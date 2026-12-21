import type { Request, Response } from 'express'
import { auditQuery, updateUserSchema, userListQuery } from '@civiclens/shared'
import { currentUser } from '../../middleware/session'
import { contextOf, idParam, ok } from '../../utils/http'
import * as service from './admin.service'

export async function overview(_req: Request, res: Response) {
  ok(res, await service.overview())
}
export async function users(req: Request, res: Response) {
  const { items, meta } = await service.listUsers(userListQuery.parse(req.query))
  ok(res, items, { meta })
}
export async function updateUser(req: Request, res: Response) {
  ok(res, await service.updateUser(currentUser(req), idParam(req), updateUserSchema.parse(req.body), contextOf(req)))
}
export async function auditLogs(req: Request, res: Response) {
  const { items, meta } = await service.listAudit(auditQuery.parse(req.query))
  ok(res, items, { meta })
}
export async function exportAudit(req: Request, res: Response) {
  const csv = await service.exportAudit(currentUser(req), auditQuery.parse(req.query), contextOf(req))
  res.attachment('civiclens-audit-log.csv').type('text/csv').send(csv)
}
