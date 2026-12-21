import type { Request, Response } from 'express'
import { pageQuery } from '@civiclens/shared'
import { currentUser } from '../../middleware/session'
import { idParam, ok } from '../../utils/http'
import * as service from './notifications.service'

export async function list(req: Request, res: Response) {
  const { items, meta } = await service.list(currentUser(req).id, pageQuery.parse(req.query))
  ok(res, items, { meta })
}
export async function unread(req: Request, res: Response) {
  ok(res, { count: await service.unreadCount(currentUser(req).id) })
}
export async function markAllRead(req: Request, res: Response) {
  await service.markAllRead(currentUser(req).id)
  ok(res, null)
}
export async function markRead(req: Request, res: Response) {
  await service.markRead(currentUser(req).id, idParam(req))
  ok(res, null)
}
export async function remove(req: Request, res: Response) {
  await service.remove(currentUser(req).id, idParam(req))
  ok(res, null)
}
