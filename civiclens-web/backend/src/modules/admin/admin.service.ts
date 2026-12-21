import {
  ROLE_LABELS, auditQuery, userListQuery, type AdminOverviewDto, type UpdateUserInput, type UserDto,
} from '@civiclens/shared'
import type { z } from 'zod'
import { prisma } from '../../database/prisma'
import type { User } from '../../generated/prisma/client'
import { audit } from '../../services/audit'
import { notify } from '../../services/notifier'
import { toCsv } from '../../utils/csv'
import { badRequest, conflict, forbidden, notFound } from '../../utils/errors'
import { pageMeta, type RequestContext } from '../../utils/http'
import * as issues from '../issues/issues.service'
import { toUserDto } from '../users/users.mapper'
import { countAdmins } from '../users/users.repository'
import { toAuditDto } from '../users/users.service'
import * as repo from './admin.repository'

export async function overview(): Promise<AdminOverviewDto> {
  const [stats, [users, pendingOfficials, pendingVerifications, openRequests, overdueIssues]] = await Promise.all([
    issues.stats(),
    repo.overview(),
  ])
  return { stats, users, pendingOfficials, pendingVerifications, openRequests, overdueIssues }
}

export async function listUsers(q: z.output<typeof userListQuery>) {
  const [rows, total] = await repo.listUsers(q)
  return { items: rows.map(toUserDto), meta: pageMeta(q, total) }
}

/** An MP without a constituency, for example, would have a title but no area to work in. */
function assertScope(user: User, role: UserDto['role']): void {
  const missing =
    (role === 'mp' && !user.constituency) ||
    (role === 'regional_minister' && !user.region) ||
    (role === 'cabinet_minister' && !user.ministry) ||
    (role === 'local_assembly' && !user.district)
  if (missing) throw badRequest(`A ${ROLE_LABELS[role]} has to register with their area of responsibility`)
}

function describe(before: User, after: User): string {
  const changes = [
    before.role !== after.role && `role ${before.role} → ${after.role}`,
    before.officialApproved !== after.officialApproved && (after.officialApproved ? 'approved' : 'approval withdrawn'),
    before.status !== after.status && `status ${after.status}`,
  ].filter(Boolean)
  return `User ${after.id}: ${changes.join(', ') || 'no change'}`
}

function changeUser(id: string, data: UpdateUserInput) {
  return prisma.$transaction(
    async (tx) => {
      const before = await tx.user.findUnique({ where: { id } })
      if (!before) throw notFound('User')
      const role = data.role ?? before.role
      if (data.role) assertScope(before, data.role)
      // A role given by an administrator is approved unless stated otherwise.
      const approved = data.officialApproved ?? (data.role ? true : before.officialApproved)
      const after = await tx.user.update({
        where: { id },
        data: { role, officialApproved: role !== 'citizen' && approved, ...(data.status && { status: data.status }) },
      })
      if ((await countAdmins(tx)) === 0) throw conflict('There must be at least one active administrator')
      if (after.status === 'suspended') await tx.session.deleteMany({ where: { userId: id } })
      return { before, after }
    },
    { isolationLevel: 'Serializable' },
  )
}

export async function updateUser(admin: User, id: string, data: UpdateUserInput, ctx: RequestContext) {
  if (id === admin.id) throw forbidden('You cannot change your own role or status')
  const { before, after } = await changeUser(id, data)
  const statusEvent = after.status === 'suspended' ? 'userSuspended' : 'userActivated'
  await audit(ctx, {
    event: before.status !== after.status ? statusEvent : 'permissionChanged',
    severity: 'critical',
    userId: admin.id,
    description: describe(before, after),
  })
  if (!before.officialApproved && after.officialApproved) {
    await notify([id], {
      title: 'Account approved',
      body: `You can now act as ${ROLE_LABELS[after.role]} on CivicLens.`,
      link: '/profile',
    })
  }
  return toUserDto(after)
}

export async function listAudit(q: z.output<typeof auditQuery>) {
  const [rows, total] = await repo.listAudit(q)
  return { items: rows.map(toAuditDto), meta: pageMeta(q, total) }
}

export async function exportAudit(admin: User, q: z.output<typeof auditQuery>, ctx: RequestContext): Promise<string> {
  const rows = (await repo.exportAudit(q)).map(toAuditDto)
  await audit(ctx, {
    event: 'dataExported',
    severity: 'warning',
    userId: admin.id,
    description: `Exported ${rows.length} audit entries`,
  })
  return toCsv([
    ['Time', 'Event', 'Severity', 'User', 'Description', 'IP address', 'Browser'],
    ...rows.map((r) => [r.createdAt, r.event, r.severity, r.userName, r.description, r.ipAddress, r.userAgent]),
  ])
}
