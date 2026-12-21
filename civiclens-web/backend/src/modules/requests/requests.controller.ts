import type { Request, Response } from 'express'
import {
  createServiceRequestSchema, serviceMessageSchema, serviceRequestQuery, updateServiceRequestSchema,
} from '@civiclens/shared'
import { currentUser } from '../../middleware/session'
import { contextOf, idParam, ok } from '../../utils/http'
import * as service from './requests.service'

export async function list(req: Request, res: Response) {
  const { items, meta } = await service.list(currentUser(req), serviceRequestQuery.parse(req.query))
  ok(res, items, { meta })
}
export async function detail(req: Request, res: Response) {
  ok(res, await service.detail(currentUser(req), idParam(req)))
}
export async function create(req: Request, res: Response) {
  ok(res, await service.create(currentUser(req), createServiceRequestSchema.parse(req.body)), { status: 201 })
}
export async function update(req: Request, res: Response) {
  const body = updateServiceRequestSchema.parse(req.body)
  ok(res, await service.update(currentUser(req), idParam(req), body, contextOf(req)))
}
export async function message(req: Request, res: Response) {
  const body = serviceMessageSchema.parse(req.body)
  ok(res, await service.sendMessage(currentUser(req), idParam(req), body), { status: 201 })
}
export async function tracked(req: Request, res: Response) {
  ok(res, await service.tracked(currentUser(req)))
}
export async function track(req: Request, res: Response) {
  ok(res, await service.track(currentUser(req), String(req.params.code)))
}
