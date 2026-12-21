import { prisma, type Db } from '../../database/prisma'
import type { Prisma, VerificationStatus } from '../../generated/prisma/client'

const withUser = { user: { select: { displayName: true, email: true } } }
export type VerificationRow = Prisma.VerificationGetPayload<{ include: typeof withUser }>

export const latest = (userId: string) =>
  prisma.verification.findFirst({ where: { userId }, orderBy: { submittedAt: 'desc' } })
export const create = (data: Prisma.VerificationUncheckedCreateInput) => prisma.verification.create({ data })
export const isCardTaken = async (db: Db, cardHash: string, userId: string) =>
  (await db.verification.count({ where: { cardHash, status: 'verified', userId: { not: userId } } })) > 0
export const list = (status: VerificationStatus, page: { skip: number; take: number }) =>
  prisma.$transaction([
    prisma.verification.findMany({ where: { status }, include: withUser, orderBy: { submittedAt: 'asc' }, ...page }),
    prisma.verification.count({ where: { status } }),
  ])
export const find = (db: Db, id: string) => db.verification.findUnique({ where: { id } })
/** Only a pending request can be decided, so two reviewers cannot overwrite each other. */
export const decide = (db: Db, id: string, data: Prisma.VerificationUncheckedUpdateManyInput) =>
  db.verification.updateMany({ where: { id, status: 'pending' }, data: { ...data, cardEncrypted: null } })
