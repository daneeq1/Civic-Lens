import type { z } from 'zod'
import type { Agency, agencyReportListQuery } from '@civiclens/shared'
import { prisma, type Db } from '../../database/prisma'
import type { Prisma } from '../../generated/prisma/client'
import { paging } from '../../utils/http'

const LISTED = {
  place: true,
  _count: { select: { evidence: true } },
} satisfies Prisma.AgencyReportInclude

const FULL = {
  place: true,
  reporter: { select: { displayName: true, email: true, phoneNumber: true } },
  evidence: { orderBy: { createdAt: 'asc' } },
  messages: { orderBy: { createdAt: 'asc' }, include: { author: { select: { displayName: true } } } },
  events: { orderBy: { createdAt: 'asc' } },
} satisfies Prisma.AgencyReportInclude

export type ListedReport = Prisma.AgencyReportGetPayload<{ include: typeof LISTED }>
export type FullReport = Prisma.AgencyReportGetPayload<{ include: typeof FULL }>
type ListQuery = z.output<typeof agencyReportListQuery>

export const findFull = (id: string, db: Db = prisma): Promise<FullReport | null> =>
  db.agencyReport.findUnique({ where: { id }, include: FULL })

export const findBasic = (id: string) => prisma.agencyReport.findUnique({ where: { id } })

export function listForHandler(q: ListQuery, agencies: readonly Agency[]) {
  const where: Prisma.AgencyReportWhereInput = {
    agency: { in: q.agency ? agencies.filter((a) => a === q.agency) : [...agencies] },
    ...(q.status && { status: q.status }),
    ...(q.category && { category: q.category }),
    ...(q.escalated !== undefined && { escalatedAt: q.escalated ? { not: null } : null }),
    ...(q.q && { trackingCode: { contains: q.q.toUpperCase() } }),
  }
  return prisma.$transaction([
    prisma.agencyReport.findMany({
      where,
      include: LISTED,
      // Escalated reports first, then the newest.
      orderBy: [{ escalatedAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }, { id: 'asc' }],
      ...paging(q),
    }),
    prisma.agencyReport.count({ where }),
  ])
}

export function listMine(reporterId: string, q: ListQuery) {
  const where: Prisma.AgencyReportWhereInput = { reporterId, ...(q.status && { status: q.status }) }
  return prisma.$transaction([
    prisma.agencyReport.findMany({ where, include: LISTED, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], ...paging(q) }),
    prisma.agencyReport.count({ where }),
  ])
}

/** Approved, active officers of the agency, for notices. */
export async function officerIds(agency: Agency): Promise<string[]> {
  const rows = await prisma.user.findMany({
    where: { role: agency === 'police' ? 'police_officer' : 'immigration_officer', officialApproved: true, status: 'active' },
    select: { id: true },
  })
  return rows.map((r) => r.id)
}

export async function adminIds(): Promise<string[]> {
  const rows = await prisma.user.findMany({
    where: { role: 'admin', officialApproved: true, status: 'active' },
    select: { id: true },
  })
  return rows.map((r) => r.id)
}

/** Officers who already worked on the report; they hear about the reporter's replies. */
export async function handlerIds(reportId: string): Promise<string[]> {
  const [events, messages] = await Promise.all([
    prisma.agencyReportEvent.findMany({ where: { reportId, actorId: { not: null } }, select: { actorId: true } }),
    prisma.agencyReportMessage.findMany({ where: { reportId, fromReporter: false }, select: { authorId: true } }),
  ])
  return [...events.map((e) => e.actorId), ...messages.map((m) => m.authorId)].filter((id): id is string => id !== null)
}

export function listPlaces(agency: Agency, region: string | undefined, includeInactive: boolean) {
  return prisma.agencyPlace.findMany({
    where: { agency, ...(region && { region }), ...(!includeInactive && { active: true }) },
    orderBy: [{ region: 'asc' }, { name: 'asc' }],
    take: 2000,
  })
}

export const findPlace = (id: string) => prisma.agencyPlace.findUnique({ where: { id } })
