import type { z } from 'zod'
import type { topicListQuery } from '@civiclens/shared'
import { prisma } from '../../database/prisma'
import type { Prisma, User } from '../../generated/prisma/client'
import { paging } from '../../utils/http'
import { containsText } from '../../utils/search'

type TopicQuery = z.output<typeof topicListQuery>
const author = { select: { displayName: true, isVerified: true } }

const topicInclude = (userId: string) =>
  ({
    author,
    likes: { where: { userId }, select: { userId: true } },
    follows: { where: { userId }, select: { userId: true } },
    _count: { select: { likes: true, replies: true } },
  }) satisfies Prisma.TopicInclude
const replyInclude = (userId: string) =>
  ({
    author,
    likes: { where: { userId }, select: { userId: true } },
    _count: { select: { likes: true } },
  }) satisfies Prisma.ReplyInclude

export type TopicRow = Prisma.TopicGetPayload<{ include: ReturnType<typeof topicInclude> }>
export type ReplyRow = Prisma.ReplyGetPayload<{ include: ReturnType<typeof replyInclude> }>

/** "My District" falls back to the region for people who never gave a district. */
function filterWhere(q: TopicQuery, user: User): Prisma.TopicWhereInput {
  if (q.filter === 'following') return { follows: { some: { userId: user.id } } }
  if (q.filter !== 'district') return {}
  if (user.district) return { district: user.district }
  return user.region ? { region: user.region } : { id: { in: [] } }
}

export function listTopics(q: TopicQuery, user: User) {
  const contains = q.q ? containsText(q.q) : null
  const where: Prisma.TopicWhereInput = {
    ...filterWhere(q, user),
    ...(q.category && { category: q.category }),
    ...(contains && { OR: [{ title: contains }, { body: contains }, { tags: { has: q.q!.toLowerCase() } }] }),
  }
  return prisma.$transaction([
    prisma.topic.findMany({
      where,
      include: topicInclude(user.id),
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }, { id: 'asc' }],
      ...paging(q),
    }),
    prisma.topic.count({ where }),
  ])
}

export const findTopic = (id: string, userId: string) =>
  prisma.topic.findUnique({ where: { id }, include: topicInclude(userId) })
export const createTopic = (data: Prisma.TopicUncheckedCreateInput, userId: string) =>
  prisma.topic.create({ data: { ...data, follows: { create: { userId } } }, include: topicInclude(userId) })
export const countView = (id: string) =>
  prisma.topic.updateMany({ where: { id }, data: { views: { increment: 1 } } })
export const setPinned = (id: string, isPinned: boolean) => prisma.topic.update({ where: { id }, data: { isPinned } })
export const removeTopic = (id: string) => prisma.topic.delete({ where: { id } })
export const followerIds = async (topicId: string) =>
  (await prisma.topicFollow.findMany({ where: { topicId }, select: { userId: true } })).map((f) => f.userId)

/** Deletes the row when it exists, creates it otherwise; returns the new state. */
async function toggle(remove: () => Promise<{ count: number }>, add: () => Promise<unknown>): Promise<boolean> {
  if ((await remove()).count > 0) return false
  await add()
  return true
}
export const toggleLike = (topicId: string, userId: string) =>
  toggle(
    () => prisma.topicLike.deleteMany({ where: { topicId, userId } }),
    () => prisma.topicLike.createMany({ data: [{ topicId, userId }], skipDuplicates: true }),
  )
export const toggleFollow = (topicId: string, userId: string) =>
  toggle(
    () => prisma.topicFollow.deleteMany({ where: { topicId, userId } }),
    () => prisma.topicFollow.createMany({ data: [{ topicId, userId }], skipDuplicates: true }),
  )
export const toggleReplyLike = (replyId: string, userId: string) =>
  toggle(
    () => prisma.replyLike.deleteMany({ where: { replyId, userId } }),
    () => prisma.replyLike.createMany({ data: [{ replyId, userId }], skipDuplicates: true }),
  )

export const listReplies = (topicId: string, userId: string, page: { skip: number; take: number }) =>
  prisma.$transaction([
    prisma.reply.findMany({ where: { topicId }, include: replyInclude(userId), orderBy: { createdAt: 'asc' }, ...page }),
    prisma.reply.count({ where: { topicId } }),
  ])
export const findReply = (topicId: string, id: string) => prisma.reply.findFirst({ where: { id, topicId } })
export const createReply = (data: Prisma.ReplyUncheckedCreateInput, userId: string) =>
  prisma.reply.create({ data, include: replyInclude(userId) })
export const removeReply = (id: string) => prisma.reply.delete({ where: { id } })
