import { Router } from 'express'
import { exportLimiter } from '../../middleware/rateLimit'
import { requireAdmin } from '../../middleware/session'
import * as verification from '../verification/verification.controller'
import * as c from './admin.controller'

export function adminRoutes(): Router {
  return Router()
    .use(requireAdmin)
    .get('/overview', c.overview)
    .get('/users', c.users)
    .patch('/users/:id', c.updateUser)
    .get('/audit-logs', c.auditLogs)
    .get('/audit-logs/export', exportLimiter(), c.exportAudit)
    .get('/verifications', verification.list)
    .post('/verifications/:id/review', verification.review)
}
