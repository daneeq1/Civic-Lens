import type { NotificationDto } from '@civiclens/shared'
import { iso, isoOrNull } from '../../utils/dates'
import { notFound } from '../../utils/errors'
import { pageMeta, paging, type Page } from '../../utils/http'
import * as repo from './notifications.repository'

export async function list(userId: string, page: Page) {
  const [rows, total] = await repo.list(userId, paging(page))
  const items = rows.map(
    (n): NotificationDto => ({
      id: n.id,
      title: n.title,
      body: n.body,
      link: n.link,
      readAt: isoOrNull(n.readAt),
      createdAt: iso(n.createdAt),
    }),
  )
  return { items, meta: pageMeta(page, total) }
}

export const unreadCount = repo.countUnread
export const markAllRead = (userId: string) => repo.markRead(userId)

export async function markRead(userId: string, id: string): Promise<void> {
  if (!(await repo.exists(userId, id))) throw notFound('Notification')
  await repo.markRead(userId, id)
}

export async function remove(userId: string, id: string): Promise<void> {
  const { count } = await repo.remove(userId, id)
  if (count === 0) throw notFound('Notification')
}
