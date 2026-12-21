import { Router } from 'express'
import { requireAdmin, requireUser } from '../../middleware/session'
import * as c from './forums.controller'

export function forumRoutes(): Router {
  return Router()
    .use(requireUser)
    .get('/', c.list)
    .post('/', c.create)
    .get('/:id', c.detail)
    .delete('/:id', c.remove)
    .post('/:id/like', c.like)
    .post('/:id/follow', c.follow)
    .post('/:id/pin', requireAdmin, c.pin)
    .get('/:id/replies', c.replies)
    .post('/:id/replies', c.reply)
    .post('/:id/replies/:replyId/like', c.likeReply)
    .delete('/:id/replies/:replyId', c.removeReply)
}
