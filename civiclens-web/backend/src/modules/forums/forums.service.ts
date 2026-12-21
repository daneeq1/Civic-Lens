import { createTopicSchema, replySchema, topicListQuery, type ReplyDto, type TopicDto } from '@civiclens/shared'
import type { z } from 'zod'
import type { User } from '../../generated/prisma/client'
import { isAdmin } from '../../middleware/session'
import { audit } from '../../services/audit'
import { notify } from '../../services/notifier'
import { iso } from '../../utils/dates'
import { forbidden, notFound } from '../../utils/errors'
import { pageMeta, paging, type Page, type RequestContext } from '../../utils/http'
import { FORMER_USER } from '../users/users.mapper'
import * as repo from './forums.repository'

const toTopicDto = (t: repo.TopicRow, user: User): TopicDto => ({
  id: t.id,
  title: t.title,
  body: t.body,
  category: t.category,
  tags: t.tags,
  authorId: t.authorId ?? '',
  authorName: t.author?.displayName ?? FORMER_USER,
  authorVerified: t.author?.isVerified ?? false,
  district: t.district ?? t.region,
  views: t.views,
  replies: t._count.replies,
  likes: t._count.likes,
  isPinned: t.isPinned,
  hasLiked: t.likes.length > 0,
  isFollowing: t.follows.length > 0,
  canDelete: t.authorId === user.id || isAdmin(user),
  createdAt: iso(t.createdAt),
})

const toReplyDto = (r: repo.ReplyRow, user: User): ReplyDto => ({
  id: r.id,
  parentId: r.parentId,
  content: r.content,
  authorName: r.author?.displayName ?? FORMER_USER,
  authorVerified: r.author?.isVerified ?? false,
  likes: r._count.likes,
  hasLiked: r.likes.length > 0,
  canDelete: r.authorId === user.id || isAdmin(user),
  createdAt: iso(r.createdAt),
})

async function topicOr404(id: string, user: User) {
  const topic = await repo.findTopic(id, user.id)
  if (!topic) throw notFound('Topic')
  return topic
}
async function replyOr404(topicId: string, id: string) {
  const reply = await repo.findReply(topicId, id)
  if (!reply) throw notFound('Reply')
  return reply
}

export async function listTopics(q: z.output<typeof topicListQuery>, user: User) {
  const [rows, total] = await repo.listTopics(q, user)
  return { items: rows.map((t) => toTopicDto(t, user)), meta: pageMeta(q, total) }
}

export async function topic(id: string, user: User): Promise<TopicDto> {
  await repo.countView(id)
  return toTopicDto(await topicOr404(id, user), user)
}

export async function createTopic(user: User, data: z.output<typeof createTopicSchema>) {
  const { district, region, id: authorId } = user
  return toTopicDto(await repo.createTopic({ ...data, authorId, district, region }, user.id), user)
}

export async function removeTopic(user: User, id: string, ctx: RequestContext): Promise<void> {
  const found = await topicOr404(id, user)
  if (found.authorId !== user.id && !isAdmin(user)) throw forbidden('You can only delete your own topics')
  await repo.removeTopic(id)
  if (found.authorId !== user.id) {
    await audit(ctx, { event: 'adminAction', severity: 'warning', userId: user.id, description: `Deleted topic ${id}` })
  }
}

export async function like(user: User, id: string) {
  await topicOr404(id, user)
  await repo.toggleLike(id, user.id)
  return toTopicDto(await topicOr404(id, user), user)
}
export async function follow(user: User, id: string) {
  await topicOr404(id, user)
  await repo.toggleFollow(id, user.id)
  return toTopicDto(await topicOr404(id, user), user)
}
export async function pin(user: User, id: string, ctx: RequestContext) {
  const found = await topicOr404(id, user)
  await repo.setPinned(id, !found.isPinned)
  const description = `${found.isPinned ? 'Unpinned' : 'Pinned'} topic ${id}`
  await audit(ctx, { event: 'adminAction', userId: user.id, description })
  return toTopicDto(await topicOr404(id, user), user)
}

export async function listReplies(topicId: string, page: Page, user: User) {
  await topicOr404(topicId, user)
  const [rows, total] = await repo.listReplies(topicId, user.id, paging(page))
  return { items: rows.map((r) => toReplyDto(r, user)), meta: pageMeta(page, total) }
}

export async function reply(user: User, topicId: string, data: z.output<typeof replySchema>) {
  const found = await topicOr404(topicId, user)
  // Threads are one level deep: answering an answer joins the same thread.
  const parent = data.parentId ? await replyOr404(topicId, data.parentId) : null
  const parentId = parent ? (parent.parentId ?? parent.id) : null
  const created = await repo.createReply({ topicId, authorId: user.id, content: data.content, parentId }, user.id)
  const followers = await repo.followerIds(topicId)
  await notify(
    [...followers, parent?.authorId ?? null].filter((id) => id !== user.id),
    { title: 'New reply', body: `${user.displayName} replied in "${found.title}".`, link: `/forums/${topicId}` },
  )
  return toReplyDto(created, user)
}

export async function likeReply(user: User, topicId: string, id: string) {
  await replyOr404(topicId, id)
  return { hasLiked: await repo.toggleReplyLike(id, user.id) }
}

export async function removeReply(user: User, topicId: string, id: string, ctx: RequestContext): Promise<void> {
  const found = await replyOr404(topicId, id)
  if (found.authorId !== user.id && !isAdmin(user)) throw forbidden('You can only delete your own replies')
  await repo.removeReply(id)
  if (found.authorId !== user.id) {
    await audit(ctx, { event: 'adminAction', severity: 'warning', userId: user.id, description: `Deleted reply ${id}` })
  }
}
