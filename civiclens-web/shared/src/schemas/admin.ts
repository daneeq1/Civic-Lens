import { z } from 'zod'
import { USER_ROLES } from '../domain/roles'
import { optionalText, pageQuery } from './common'

export const userListQuery = pageQuery.extend({
  q: z.string().trim().max(100).optional(),
  role: z.enum(USER_ROLES).optional(),
  status: z.enum(['active', 'suspended']).optional(),
  /** Official sign-ups waiting for approval. */
  pending: z.stringbool().optional(),
  sort: z.enum(['newest', 'oldest', 'name']).default('newest'),
})
export const updateUserSchema = z
  .object({
    role: z.enum(USER_ROLES).optional(),
    officialApproved: z.boolean().optional(),
    status: z.enum(['active', 'suspended']).optional(),
  })
  .refine((v) => Object.values(v).some((x) => x !== undefined), 'Nothing to update')
export type UpdateUserInput = z.infer<typeof updateUserSchema>

export const reviewVerificationSchema = z
  .object({ decision: z.enum(['verified', 'failed']), reason: optionalText(300) })
  .refine((v) => v.decision === 'verified' || !!v.reason, {
    path: ['reason'],
    message: 'Please give a reason',
  })
export const verificationQuery = pageQuery.extend({
  status: z.enum(['pending', 'verified', 'failed']).default('pending'),
})

export const AUDIT_EVENTS = [
  'login', 'logout', 'loginFailed', 'passwordChanged', 'passwordReset', 'accountRegistered',
  'dataExported', 'dataDeleted', 'issueCreated', 'issueUpdated', 'issueStatusChanged',
  'issueDeleted', 'issueCommented', 'issueVoted', 'profileUpdated', 'settingsChanged',
  'verificationRequested', 'verificationCompleted', 'adminAction', 'permissionChanged',
  'userSuspended', 'userActivated', 'securityAlert', 'agencyReportCreated', 'agencyReportViewed',
  'agencyReportStatusChanged', 'agencyReportEscalated', 'reporterIdentityRevealed',
  'agencyPlaceChanged',
] as const
export type AuditEvent = (typeof AUDIT_EVENTS)[number]
export const AUDIT_SEVERITIES = ['info', 'warning', 'critical'] as const

export const auditQuery = pageQuery.extend({
  event: z.enum(AUDIT_EVENTS).optional(),
  severity: z.enum(AUDIT_SEVERITIES).optional(),
  userId: z.uuid().optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
})
