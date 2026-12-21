import type { z } from 'zod'
import type { auditQuery, userListQuery } from '@civiclens/shared'
import { prisma } from '../../database/prisma'
import type { Prisma } from '../../generated/prisma/client'
import { DAY_MS, fromDay } from '../../utils/dates'
import { paging } from '../../utils/http'
import { containsText } from '../../utils/search'

const ORDER = {
  newest: { createdAt: 'desc' },
  oldest: { createdAt: 'asc' },
  name: { displayName: 'asc' },
} as const
const PENDING: Prisma.UserWhereInput = {
  officialApproved: false,
  role: {
    in: ['official', 'mp', 'regional_minister', 'cabinet_minister', 'local_assembly', 'ngo', 'police_officer', 'immigration_officer'],
  },
}

export function listUsers(q: z.output<typeof userListQuery>) {
  const contains = q.q ? containsText(q.q) : null
  const where: Prisma.UserWhereInput = {
    AND: [
      q.role ? { role: q.role } : {},
      q.status ? { status: q.status } : {},
      q.pending ? PENDING : {},
      contains ? { OR: [{ displayName: contains }, { email: contains }] } : {},
    ],
  }
  return prisma.$transaction([
    prisma.user.findMany({ where, orderBy: [ORDER[q.sort], { id: 'asc' }], ...paging(q) }),
    prisma.user.count({ where }),
  ])
}

export const overview = () =>
  Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: PENDING }),
    prisma.verification.count({ where: { status: 'pending' } }),
    prisma.serviceRequest.count({ where: { status: { not: 'completed' } } }),
    prisma.issue.count({ where: { status: { not: 'resolved' }, dueAt: { lt: new Date() } } }),
  ])

type AuditFilter = Omit<z.output<typeof auditQuery>, 'page' | 'limit'>
const auditWhere = (q: AuditFilter): Prisma.AuditLogWhereInput => ({
  ...(q.event && { event: q.event }),
  ...(q.severity && { severity: q.severity }),
  ...(q.userId && { userId: q.userId }),
  ...((q.from || q.to) && {
    createdAt: {
      ...(q.from && { gte: fromDay(q.from) }),
      ...(q.to && { lt: new Date(fromDay(q.to).getTime() + DAY_MS) }),
    },
  }),
})
const withUser = { user: { select: { displayName: true } } }
export const EXPORT_LIMIT = 50_000

export function listAudit(q: z.output<typeof auditQuery>) {
  const where = auditWhere(q)
  return prisma.$transaction([
    prisma.auditLog.findMany({ where, include: withUser, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], ...paging(q) }),
    prisma.auditLog.count({ where }),
  ])
}
export const exportAudit = (q: AuditFilter) =>
  prisma.auditLog.findMany({ where: auditWhere(q), include: withUser, orderBy: { createdAt: 'desc' }, take: EXPORT_LIMIT })
