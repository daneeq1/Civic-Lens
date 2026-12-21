import {
  ROLE_LABELS, districtKey, getCategoriesForMinistry, getConstituencyWithMP, getConstituency, getRegionalMinister,
  isOfficialRole, getCabinetMinister, type LoginInput, type RegisterData, agencyOfRole,
} from '@civiclens/shared'
import { env } from '../../config/env'
import { prisma } from '../../database/prisma'
import type { Prisma, User } from '../../generated/prisma/client'
import { audit } from '../../services/audit'
import { sendMail } from '../../services/mailer'
import { notify } from '../../services/notifier'
import { hashPassword, hashToken, newToken, verifyPassword } from '../../utils/crypto'
import { DAY_MS } from '../../utils/dates'
import { AppError, badRequest, conflict } from '../../utils/errors'
import type { RequestContext } from '../../utils/http'
import * as repo from './auth.repository'

const MAX_FAILURES = 5
const LOCK_MS = 15 * 60_000
const RESET_MS = 60 * 60_000
const badLogin = () => new AppError(401, 'INVALID_LOGIN', 'Incorrect email or password')

function assertUnlocked(user: User): void {
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new AppError(429, 'ACCOUNT_LOCKED', 'Too many failed attempts. Please try again in 15 minutes.')
  }
}

async function startSession(userId: string, ctx: RequestContext): Promise<string> {
  const token = newToken()
  await repo.createSession(userId, hashToken(token), new Date(Date.now() + env.SESSION_DAYS * DAY_MS), ctx)
  return token
}

/** Party, region and categories are looked up here, never taken from the browser. */
function scopeFor(data: RegisterData): Partial<Prisma.UserCreateInput> {
  switch (data.role) {
    case 'citizen':
      return { region: data.region ?? null }
    case 'mp':
      return {
        region: data.region,
        constituency: data.constituency,
        party: (getConstituencyWithMP(data.constituency) ?? getConstituency(data.constituency))?.party ?? null,
      }
    case 'regional_minister':
      return { region: data.region, party: getRegionalMinister(data.region)?.party ?? null }
    case 'cabinet_minister':
      return {
        ministry: data.ministry,
        party: getCabinetMinister(data.ministry)?.party ?? null,
        issueCategories: getCategoriesForMinistry(data.ministry),
      }
    case 'local_assembly':
      return {
        region: data.region ?? null,
        district: data.district,
        districtKey: districtKey(data.district),
        assemblyRole: data.assemblyRole,
      }
    case 'police_officer':
    case 'immigration_officer':
      return { region: data.region, serviceNumber: data.serviceNumber, rank: data.rank }
  }
}

async function announceOfficial(user: User): Promise<void> {
  const admins = await prisma.user.findMany({
    where: { role: 'admin', officialApproved: true },
    select: { id: true },
  })
  await notify(
    admins.map((a) => a.id),
    {
      title: 'Official account awaiting approval',
      body: `${user.displayName} registered as ${ROLE_LABELS[user.role]}.`,
      link: '/admin/users?pending=true',
    },
  )
}

export async function register(data: RegisterData, ctx: RequestContext): Promise<{ user: User; token: string }> {
  const message = 'An account with this email already exists'
  if (await repo.findByEmail(data.email)) throw conflict(message, { email: message })
  const user = await repo.createUser({
    email: data.email,
    passwordHash: await hashPassword(data.password),
    displayName: data.displayName,
    phoneNumber: data.phoneNumber ?? null,
    role: data.role,
    lastLoginAt: new Date(),
    ...scopeFor(data),
  })
  await audit(ctx, {
    event: 'accountRegistered',
    userId: user.id,
    description: `Account registered as ${ROLE_LABELS[user.role]}`,
  })
  if (isOfficialRole(user.role) || agencyOfRole(user.role)) await announceOfficial(user)
  return { user, token: await startSession(user.id, ctx) }
}

export async function login(input: LoginInput, ctx: RequestContext): Promise<{ user: User; token: string }> {
  const user = await repo.findByEmail(input.email)
  if (user) assertUnlocked(user)
  if (!(await verifyPassword(user?.passwordHash, input.password)) || !user) {
    const locked = user ? await repo.countFailedLogin(user.id, MAX_FAILURES, LOCK_MS) : false
    await audit(ctx, {
      event: locked ? 'securityAlert' : 'loginFailed',
      severity: locked ? 'critical' : 'warning',
      userId: user?.id ?? null,
      description: locked ? `Account locked after ${MAX_FAILURES} failed logins` : 'Failed login attempt',
    })
    throw badLogin()
  }
  if (user.status !== 'active') {
    throw new AppError(403, 'SUSPENDED', 'This account is suspended. Please contact the administrator.')
  }
  const updated = await repo.updateUser(user.id, { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() })
  await audit(ctx, { event: 'login', userId: user.id, description: 'User logged in' })
  return { user: updated, token: await startSession(user.id, ctx) }
}

export async function logout(user: User, sessionId: string, ctx: RequestContext): Promise<void> {
  await repo.deleteSession(sessionId)
  await audit(ctx, { event: 'logout', userId: user.id, description: 'User logged out' })
}

/** Runs after the response was sent, so nothing reveals whether the account exists. */
export async function requestReset(email: string): Promise<void> {
  const user = await repo.findByEmail(email)
  if (!user || user.status !== 'active') return
  const token = newToken()
  await repo.createResetToken(user.id, hashToken(token), new Date(Date.now() + RESET_MS))
  await sendMail({
    to: user.email,
    subject: 'Reset your password',
    text: [
      `Hello ${user.displayName},`,
      'Use this link within one hour to choose a new password:',
      // After "#", so the token never reaches server logs or Referer headers.
      `${env.APP_URL}/reset-password#token=${token}`,
      'If you did not ask for this, you can ignore this message.',
    ].join('\n\n'),
  })
}

export async function resetPassword(token: string, password: string, ctx: RequestContext): Promise<void> {
  const invalid = () => badRequest('This link is invalid or has expired. Please request a new one.')
  const record = await repo.findResetToken(hashToken(token))
  if (!record || record.usedAt || record.expiresAt <= new Date() || record.user.status !== 'active') throw invalid()
  if (!(await repo.consumeResetToken(record.id, record.userId, await hashPassword(password)))) throw invalid()
  await audit(ctx, {
    event: 'passwordReset',
    severity: 'warning',
    userId: record.userId,
    description: 'Password reset by e-mail; all sessions ended',
  })
}

/** Confirms it is really the owner before something sensitive happens. */
export async function confirmPassword(user: User, password: string, field: string): Promise<void> {
  assertUnlocked(user)
  if (await verifyPassword(user.passwordHash, password)) return
  await repo.countFailedLogin(user.id, MAX_FAILURES, LOCK_MS)
  throw badRequest('The password is incorrect', { [field]: 'The password is incorrect' })
}

export async function changePassword(
  user: User,
  sessionId: string,
  input: { currentPassword: string; newPassword: string },
  ctx: RequestContext,
): Promise<void> {
  await confirmPassword(user, input.currentPassword, 'currentPassword')
  await repo.updateUser(user.id, { passwordHash: await hashPassword(input.newPassword) })
  await repo.deleteSessions(user.id, sessionId)
  await audit(ctx, {
    event: 'passwordChanged',
    severity: 'warning',
    userId: user.id,
    description: 'Password changed; other sessions ended',
  })
}
