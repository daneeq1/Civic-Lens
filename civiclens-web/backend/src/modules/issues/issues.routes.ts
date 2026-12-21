import { Router } from 'express'
import { canActAsOfficial } from '@civiclens/shared'
import { requireThat, requireUser } from '../../middleware/session'
import { issuePhotos } from '../../middleware/upload'
import * as c from './issues.controller'

const official = requireThat(canActAsOfficial, 'Only approved officials can do this')

/** Like every screen of the original app, reading issues requires an account. */
export function issueRoutes(): Router {
  return Router()
    .use(requireUser)
    .get('/', c.list)
    .get('/trending', c.trending)
    .get('/map', c.map)
    .get('/stats', c.stats)
    .post('/', issuePhotos, c.create)
    .get('/:id', c.detail)
    .delete('/:id', c.remove)
    .post('/:id/vote', c.vote)
    .patch('/:id/status', official, c.updateStatus)
    .get('/:id/comments', c.comments)
    .post('/:id/comments', c.addComment)
    .patch('/:id/comments/:commentId', c.editComment)
    .delete('/:id/comments/:commentId', c.removeComment)
    .post('/:id/agency-updates', official, c.addUpdate)
    .patch('/:id/agency-updates/:updateId', official, c.editUpdate)
    .delete('/:id/agency-updates/:updateId', official, c.removeUpdate)
}
