import type { Request, Response } from 'express'
import {
  agencyUpdatePatchSchema, agencyUpdateSchema, commentSchema, createIssueSchema, issueListQuery, mapQuery, pageQuery,
  updateStatusSchema,
} from '@civiclens/shared'
import { currentUser } from '../../middleware/session'
import { contextOf, idParam, ok } from '../../utils/http'
import * as discussion from './discussion.service'
import * as issues from './issues.service'

export async function list(req: Request, res: Response) {
  const { items, meta } = await issues.list(issueListQuery.parse(req.query), req.user)
  ok(res, items, { meta })
}
export async function trending(req: Request, res: Response) {
  ok(res, await issues.trending(req.user))
}
export async function map(req: Request, res: Response) {
  ok(res, await issues.forMap(mapQuery.parse(req.query)))
}
export async function stats(_req: Request, res: Response) {
  ok(res, await issues.stats())
}
export async function detail(req: Request, res: Response) {
  ok(res, await issues.detail(idParam(req), req.user))
}
export async function create(req: Request, res: Response) {
  const data = createIssueSchema.parse(req.body)
  const photos = Array.isArray(req.files) ? req.files.map((f) => f.buffer) : []
  ok(res, await issues.create(currentUser(req), data, photos, contextOf(req)), { status: 201 })
}
export async function vote(req: Request, res: Response) {
  ok(res, await issues.toggleVote(currentUser(req), idParam(req), contextOf(req)))
}
export async function updateStatus(req: Request, res: Response) {
  ok(res, await issues.updateStatus(currentUser(req), idParam(req), updateStatusSchema.parse(req.body), contextOf(req)))
}
export async function remove(req: Request, res: Response) {
  await issues.remove(currentUser(req), idParam(req), contextOf(req))
  ok(res, null)
}

export async function comments(req: Request, res: Response) {
  const { items, meta } = await discussion.listComments(idParam(req), pageQuery.parse(req.query), req.user)
  ok(res, items, { meta })
}
export async function addComment(req: Request, res: Response) {
  const body = commentSchema.parse(req.body)
  ok(res, await discussion.addComment(currentUser(req), idParam(req), body, contextOf(req)), { status: 201 })
}
export async function editComment(req: Request, res: Response) {
  const body = commentSchema.parse(req.body)
  ok(res, await discussion.editComment(currentUser(req), idParam(req), idParam(req, 'commentId'), body))
}
export async function removeComment(req: Request, res: Response) {
  await discussion.removeComment(currentUser(req), idParam(req), idParam(req, 'commentId'), contextOf(req))
  ok(res, null)
}

export async function addUpdate(req: Request, res: Response) {
  const body = agencyUpdateSchema.parse(req.body)
  ok(res, await discussion.addUpdate(currentUser(req), idParam(req), body, contextOf(req)), { status: 201 })
}
export async function editUpdate(req: Request, res: Response) {
  const body = agencyUpdatePatchSchema.parse(req.body)
  ok(res, await discussion.editUpdate(currentUser(req), idParam(req), idParam(req, 'updateId'), body))
}
export async function removeUpdate(req: Request, res: Response) {
  await discussion.removeUpdate(currentUser(req), idParam(req), idParam(req, 'updateId'), contextOf(req))
  ok(res, null)
}
