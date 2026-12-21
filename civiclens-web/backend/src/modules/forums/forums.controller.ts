import type { Request, Response } from 'express'
import { createTopicSchema, pageQuery, replySchema, topicListQuery } from '@civiclens/shared'
import { currentUser } from '../../middleware/session'
import { contextOf, idParam, ok } from '../../utils/http'
import * as service from './forums.service'

export async function list(req: Request, res: Response) {
  const { items, meta } = await service.listTopics(topicListQuery.parse(req.query), currentUser(req))
  ok(res, items, { meta })
}
export async function detail(req: Request, res: Response) {
  ok(res, await service.topic(idParam(req), currentUser(req)))
}
export async function create(req: Request, res: Response) {
  ok(res, await service.createTopic(currentUser(req), createTopicSchema.parse(req.body)), { status: 201 })
}
export async function remove(req: Request, res: Response) {
  await service.removeTopic(currentUser(req), idParam(req), contextOf(req))
  ok(res, null)
}
export async function like(req: Request, res: Response) {
  ok(res, await service.like(currentUser(req), idParam(req)))
}
export async function follow(req: Request, res: Response) {
  ok(res, await service.follow(currentUser(req), idParam(req)))
}
export async function pin(req: Request, res: Response) {
  ok(res, await service.pin(currentUser(req), idParam(req), contextOf(req)))
}
export async function replies(req: Request, res: Response) {
  const { items, meta } = await service.listReplies(idParam(req), pageQuery.parse(req.query), currentUser(req))
  ok(res, items, { meta })
}
export async function reply(req: Request, res: Response) {
  ok(res, await service.reply(currentUser(req), idParam(req), replySchema.parse(req.body)), { status: 201 })
}
export async function likeReply(req: Request, res: Response) {
  ok(res, await service.likeReply(currentUser(req), idParam(req), idParam(req, 'replyId')))
}
export async function removeReply(req: Request, res: Response) {
  await service.removeReply(currentUser(req), idParam(req), idParam(req, 'replyId'), contextOf(req))
  ok(res, null)
}
