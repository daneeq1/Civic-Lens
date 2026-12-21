import type { Request, Response } from 'express'
import { deleteAccountSchema, pageQuery, updateProfileSchema } from '@civiclens/shared'
import { clearSessionCookie, currentUser } from '../../middleware/session'
import { badRequest } from '../../utils/errors'
import { contextOf, idParam, ok } from '../../utils/http'
import { toUserDto } from './users.mapper'
import * as service from './users.service'

export const me = (req: Request, res: Response) => ok(res, toUserDto(currentUser(req)))

export async function updateMe(req: Request, res: Response) {
  ok(res, await service.updateProfile(currentUser(req), updateProfileSchema.parse(req.body), contextOf(req)))
}

export async function updatePhoto(req: Request, res: Response) {
  if (!req.file) throw badRequest('Please choose a photo')
  ok(res, await service.updatePhoto(currentUser(req), req.file.buffer, contextOf(req)))
}

export async function updatePreferences(req: Request, res: Response) {
  ok(res, await service.updatePreferences(currentUser(req), req.body, contextOf(req)))
}

export async function exportData(req: Request, res: Response) {
  const data = await service.exportData(currentUser(req), contextOf(req))
  res.attachment('civiclens-my-data.json').type('json').send(JSON.stringify(data, null, 2))
}

export async function deleteMe(req: Request, res: Response) {
  await service.deleteAccount(currentUser(req), deleteAccountSchema.parse(req.body).password, contextOf(req))
  clearSessionCookie(res)
  ok(res, null)
}

export async function sessions(req: Request, res: Response) {
  ok(res, await service.listSessions(currentUser(req), req.sessionId))
}

export async function endSession(req: Request, res: Response) {
  await service.endSession(currentUser(req), idParam(req))
  ok(res, null)
}

export async function activity(req: Request, res: Response) {
  const { items, meta } = await service.activity(currentUser(req), pageQuery.parse(req.query))
  ok(res, items, { meta })
}
