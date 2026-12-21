import { Router } from 'express'
import { isStaff, requireThat, requireUser } from '../../middleware/session'
import * as c from './requests.controller'

export function requestRoutes(): Router {
  return Router()
    .use(requireUser)
    .get('/', c.list)
    .post('/', c.create)
    .get('/:id', c.detail)
    .patch('/:id', requireThat(isStaff), c.update)
    .post('/:id/messages', c.message)
}

export function trackingRoutes(): Router {
  return Router().use(requireUser).get('/', c.tracked).get('/:code', c.track)
}
