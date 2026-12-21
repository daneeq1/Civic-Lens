import {
  districtKey, preferencesSchema, type AuditEntryDto, type Preferences, type UserDto, updateProfileSchema,
} from '@civiclens/shared'
import type { z } from 'zod'
import { prisma } from '../../database/prisma'
import type { AuditLog, User } from '../../generated/prisma/client'
import { audit } from '../../services/audit'
import { deleteImages, saveImages } from '../../services/images'
import { readPreferences } from '../../services/notifier'
import { iso } from '../../utils/dates'
import { badRequest, conflict, notFound } from '../../utils/errors'
import { pageMeta, paging, type Page, type RequestContext } from '../../utils/http'
import { confirmPassword } from '../auth/auth.service'
import * as repo from './users.repository'
import { toUserDto } from './users.mapper'

type ProfileData = z.output<typeof updateProfileSchema>

/** Where an official may act follows from region and district, so only citizens edit those freely. */
export async function updateProfile(user: User, data: ProfileData, ctx: RequestContext): Promise<UserDto> {
  const changesScope =
    ('region' in data && (data.region ?? null) !== user.region) ||
    ('district' in data && (data.district ?? null) !== user.district)
  if (changesScope && user.role !== 'citizen') {
    throw badRequest('Your region and district are part of your official registration. Please contact the administrator.')
  }
  const updated = await repo.updateUser(user.id, {
    ...(data.displayName && { displayName: data.displayName }),
    ...('phoneNumber' in data && { phoneNumber: data.phoneNumber ?? null }),
    ...('region' in data && { region: data.region ?? null }),
    ...('district' in data && { district: data.district ?? null, districtKey: districtKey(data.district) }),
  })
  await audit(ctx, { event: 'profileUpdated', userId: user.id, description: 'Profile updated' })
  return toUserDto(updated)
}

export async function updatePhoto(user: User, file: Buffer, ctx: RequestContext): Promise<UserDto> {
  const [photoFile] = await saveImages([file], 'avatar')
  const updated = await repo.updateUser(user.id, { photoFile: photoFile! })
  if (user.photoFile) await deleteImages([user.photoFile])
  await audit(ctx, { event: 'profileUpdated', userId: user.id, description: 'Profile photo updated' })
  return toUserDto(updated)
}

export async function updatePreferences(user: User, input: unknown, ctx: RequestContext): Promise<UserDto> {
  const preferences: Preferences = { ...readPreferences(user.preferences), ...preferencesSchema.parse(input) }
  const updated = await repo.updateUser(user.id, { preferences })
  await audit(ctx, { event: 'settingsChanged', userId: user.id, description: 'Settings changed' })
  return toUserDto(updated)
}

export async function exportData(user: User, ctx: RequestContext) {
  const data = await repo.collectPersonalData(user.id)
  await audit(ctx, { event: 'dataExported', userId: user.id, description: 'Personal data downloaded' })
  return { exportedAt: iso(new Date()), profile: toUserDto(user), ...data }
}

/**
 * Removes the account and everything private. Reports, comments and forum posts are part
 * of a public record, so they stay without a name.
 */
export async function deleteAccount(user: User, password: string, ctx: RequestContext): Promise<void> {
  await confirmPassword(user, password, 'password')
  await prisma.$transaction(
    async (tx) => {
      await repo.removeUser(tx, user.id)
      if (user.role === 'admin' && (await repo.countAdmins(tx)) === 0) {
        throw conflict('You are the only administrator. Appoint another one first.')
      }
    },
    { isolationLevel: 'Serializable' },
  )
  if (user.photoFile) await deleteImages([user.photoFile])
  await audit(ctx, { event: 'dataDeleted', severity: 'warning', description: 'An account was deleted by its owner' })
}

export async function listSessions(user: User, currentId: string | undefined) {
  const sessions = await repo.listSessions(user.id)
  return sessions.map((s) => ({
    ...s,
    createdAt: iso(s.createdAt),
    lastSeenAt: iso(s.lastSeenAt),
    isCurrent: s.id === currentId,
  }))
}

export async function endSession(user: User, id: string): Promise<void> {
  const { count } = await repo.endSession(user.id, id)
  if (count === 0) throw notFound('Session')
}

export function toAuditDto(a: AuditLog & { user?: { displayName: string } | null }): AuditEntryDto {
  return {
    id: a.id,
    event: a.event as AuditEntryDto['event'],
    severity: a.severity,
    userId: a.userId,
    userName: a.user?.displayName ?? null,
    description: a.description,
    ipAddress: a.ipAddress,
    userAgent: a.userAgent,
    createdAt: iso(a.createdAt),
  }
}

export async function activity(user: User, page: Page) {
  const [rows, total] = await repo.listActivity(user.id, paging(page))
  return { items: rows.map(toAuditDto), meta: pageMeta(page, total) }
}
