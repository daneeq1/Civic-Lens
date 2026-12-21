import { prisma, type Db } from '../../database/prisma'
import type { Prisma } from '../../generated/prisma/client'

const include = {
  requester: { select: { displayName: true } },
  events: { orderBy: { createdAt: 'asc' }, include: { user: { select: { displayName: true } } } },
} satisfies Prisma.ServiceRequestInclude
export type RequestRow = Prisma.ServiceRequestGetPayload<{ include: typeof include }>

export const list = (where: Prisma.ServiceRequestWhereInput, page: { skip: number; take: number }) =>
  prisma.$transaction([
    prisma.serviceRequest.findMany({ where, include, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], ...page }),
    prisma.serviceRequest.count({ where }),
  ])
export const find = (id: string) => prisma.serviceRequest.findUnique({ where: { id }, include })
export const findByCode = (trackingCode: string) => prisma.serviceRequest.findUnique({ where: { trackingCode } })
export const findIssueByCode = (trackingCode: string) => prisma.issue.findUnique({ where: { trackingCode } })
export const create = (db: Db, data: Prisma.ServiceRequestUncheckedCreateInput) =>
  db.serviceRequest.create({ data, include })
export const update = (db: Db, id: string, data: Prisma.ServiceRequestUncheckedUpdateInput) =>
  db.serviceRequest.update({ where: { id }, data })
export const addEvent = (db: Db, data: Prisma.ServiceEventUncheckedCreateInput) => db.serviceEvent.create({ data })

const RECENT = 50
export const mine = (userId: string) =>
  Promise.all([
    prisma.issue.findMany({ where: { reporterId: userId }, orderBy: { updatedAt: 'desc' }, take: RECENT }),
    prisma.serviceRequest.findMany({ where: { requesterId: userId }, orderBy: { updatedAt: 'desc' }, take: RECENT }),
  ])
