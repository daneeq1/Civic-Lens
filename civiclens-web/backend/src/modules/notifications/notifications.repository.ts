import { prisma } from '../../database/prisma'

export const list = (userId: string, page: { skip: number; take: number }) =>
  prisma.$transaction([
    prisma.notification.findMany({ where: { userId }, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], ...page }),
    prisma.notification.count({ where: { userId } }),
  ])
export const countUnread = (userId: string) => prisma.notification.count({ where: { userId, readAt: null } })
export const exists = async (userId: string, id: string) =>
  (await prisma.notification.count({ where: { userId, id } })) > 0
export const markRead = (userId: string, id?: string) =>
  prisma.notification.updateMany({ where: { userId, readAt: null, ...(id && { id }) }, data: { readAt: new Date() } })
export const remove = (userId: string, id: string) => prisma.notification.deleteMany({ where: { userId, id } })
