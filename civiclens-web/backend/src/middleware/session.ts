import type { CookieOptions, NextFunction, Request, RequestHandler, Response } from 'express'
import { canActAsOfficial } from '@civiclens/shared'
import { env } from '../config/env'
import { prisma } from '../database/prisma'
import type { User } from '../generated/prisma/client'
import { hashToken } from '../utils/crypto'
import { DAY_MS } from '../utils/dates'
import { AppError, forbidden, unauthorized } from '../utils/errors'

declare global {
  namespace Express {
    interface Request {
      user?: User
      sessionId?: string
    }
  }
}

/** The __Host- prefix makes browsers insist on https, path "/" and no Domain attribute. */
export const SESSION_COOKIE = env.COOKIE_SECURE ? '__Host-civiclens' : 'civiclens'
const cookieOptions: CookieOptions = { httpOnly: true, secure: env.COOKIE_SECURE, sameSite: 'lax', path: '/' }

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: env.SESSION_DAYS * DAY_MS })
}
export const clearSessionCookie = (res: Response) => res.clearCookie(SESSION_COOKIE, cookieOptions)

const TOUCH_INTERVAL_MS = 5 * 60_000

export async function loadSession(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const token: unknown = req.cookies?.[SESSION_COOKIE]
  if (typeof token !== 'string' || token.length > 200) return next()

  const session = await prisma.session.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } })
  const now = new Date()
  if (!session || session.expiresAt <= now || session.user.status !== 'active') return next()

  if (now.getTime() - session.lastSeenAt.getTime() > TOUCH_INTERVAL_MS) {
    await prisma.session.updateMany({ where: { id: session.id }, data: { lastSeenAt: now } })
  }
  req.user = session.user
  req.sessionId = session.id
  next()
}

export const requireUser: RequestHandler = (req, _res, next) => {
  next(req.user ? undefined : unauthorized())
}

/** Use in handlers that run after requireUser. */
export function currentUser(req: Request): User {
  if (!req.user) throw unauthorized()
  return req.user
}

export function requireThat(allowed: (user: User) => boolean, message?: string): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) return next(unauthorized())
    next(allowed(req.user) ? undefined : forbidden(message))
  }
}

export const isAdmin = (user: User) => user.role === 'admin' && user.officialApproved
export const requireAdmin = requireThat(isAdmin)
/** Staff who process service requests: administrators and approved government officials. */
export const isStaff = (user: User) => isAdmin(user) || (user.role === 'official' && canActAsOfficial(user))

/**
 * Cross-site pages cannot add a custom header without a CORS preflight, which only
 * our own origins pass. Together with SameSite cookies this blocks CSRF.
 */
export function csrfProtection(allowedOrigins: readonly string[]): RequestHandler {
  return (req, _res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
    const origin = req.get('origin')
    const trusted = req.get('x-requested-with') === 'CivicLens' && (!origin || allowedOrigins.includes(origin))
    next(trusted ? undefined : new AppError(403, 'CSRF', 'This request did not come from the CivicLens website'))
  }
}
