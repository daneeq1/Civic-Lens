import { Router, type RequestHandler } from 'express'
import { exportLimiter } from '../../middleware/rateLimit'
import { requireUser } from '../../middleware/session'
import { avatarPhoto } from '../../middleware/upload'
import * as c from './users.controller'

export function userRoutes(attempts: RequestHandler): Router {
  return Router()
    .use(requireUser)
    .get('/', c.me)
    .patch('/', c.updateMe)
    .delete('/', attempts, c.deleteMe)
    .put('/photo', avatarPhoto, c.updatePhoto)
    .patch('/preferences', c.updatePreferences)
    .get('/export', exportLimiter(), c.exportData)
    .get('/activity', c.activity)
    .get('/sessions', c.sessions)
    .delete('/sessions/:id', c.endSession)
}
