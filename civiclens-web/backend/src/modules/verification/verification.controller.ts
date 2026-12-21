import type { Request, Response } from 'express'
import { ghanaCardSchema, reviewVerificationSchema, verificationQuery } from '@civiclens/shared'
import { currentUser } from '../../middleware/session'
import { contextOf, idParam, ok } from '../../utils/http'
import * as service from './verification.service'

export async function status(req: Request, res: Response) {
  ok(res, await service.status(currentUser(req)))
}
export async function submit(req: Request, res: Response) {
  ok(res, await service.submit(currentUser(req), ghanaCardSchema.parse(req.body), contextOf(req)), { status: 201 })
}
export async function list(req: Request, res: Response) {
  const query = verificationQuery.parse(req.query)
  const { items, meta } = await service.listForReview(currentUser(req), query, contextOf(req))
  ok(res, items, { meta })
}
export async function review(req: Request, res: Response) {
  await service.review(currentUser(req), idParam(req), reviewVerificationSchema.parse(req.body), contextOf(req))
  ok(res, null)
}
