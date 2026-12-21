import { Router } from 'express'
import { canViewAnalytics } from '@civiclens/shared'
import { exportLimiter } from '../../middleware/rateLimit'
import { requireThat } from '../../middleware/session'
import * as c from './analytics.controller'

export function analyticsRoutes(): Router {
  return Router()
    .use(requireThat(canViewAnalytics, 'Analytics are available to approved officials and organisations'))
    .get('/', c.overview)
    .get('/export', exportLimiter(), c.download)
}
