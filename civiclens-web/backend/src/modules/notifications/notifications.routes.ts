import { Router } from 'express'
import { requireUser } from '../../middleware/session'
import * as c from './notifications.controller'

export function notificationRoutes(): Router {
  return Router()
    .use(requireUser)
    .get('/', c.list)
    .get('/unread-count', c.unread)
    .post('/read-all', c.markAllRead)
    .post('/:id/read', c.markRead)
    .delete('/:id', c.remove)
}
