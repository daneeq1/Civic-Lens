import { prisma, type Db } from '../../database/prisma'
import type { Prisma } from '../../generated/prisma/client'
import type { RequestContext } from '../../utils/http'

export const findByEmail = (email: string) => prisma.user.findUnique({ where: { email } })
export const createUser = (data: Prisma.UserCreateInput) => prisma.user.create({ data })
export const updateUser = (id: string, data: Prisma.UserUpdateInput, db: Db = prisma) =>
  db.user.update({ where: { id }, data })

export const createSession = (userId: string, tokenHash: string, expiresAt: Date, ctx: RequestContext) =>
  prisma.session.create({ data: { userId, tokenHash, expiresAt, ...ctx } })
export const deleteSession = (id: string) => prisma.session.deleteMany({ where: { id } })
export const deleteSessions = (userId: string, except?: string, db: Db = prisma) =>
  db.session.deleteMany({ where: { userId, ...(except && { id: { not: except } }) } })

export const createResetToken = (userId: string, tokenHash: string, expiresAt: Date) =>
  prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { userId } }),
    prisma.passwordResetToken.create({ data: { userId, tokenHash, expiresAt } }),
  ])
export const findResetToken = (tokenHash: string) =>
  prisma.passwordResetToken.findUnique({ where: { tokenHash }, include: { user: true } })

/** Counts in the database, so parallel guesses cannot slip past the limit. */
export async function countFailedLogin(userId: string, max: number, lockMs: number): Promise<boolean> {
  const { failedLogins } = await prisma.user.update({
    where: { id: userId },
    data: { failedLogins: { increment: 1 } },
  })
  if (failedLogins < max) return false
  await prisma.user.update({
    where: { id: userId },
    data: { failedLogins: 0, lockedUntil: new Date(Date.now() + lockMs) },
  })
  return true
}

/** Marks the token used and changes the password together; false when it was already used. */
export function consumeResetToken(tokenId: string, userId: string, passwordHash: string): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.passwordResetToken.updateMany({
      where: { id: tokenId, usedAt: null },
      data: { usedAt: new Date() },
    })
    if (count === 0) return false
    await updateUser(userId, { passwordHash, failedLogins: 0, lockedUntil: null }, tx)
    await deleteSessions(userId, undefined, tx)
    return true
  })
}
