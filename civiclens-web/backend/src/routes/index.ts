import { Router } from 'express'
import { openApiDocument } from '../docs/openapi'
import { limiter } from '../middleware/rateLimit'
import { unknownRoute } from '../middleware/errors'
import { adminRoutes } from '../modules/admin/admin.routes'
import { agencyReportRoutes } from '../modules/agencyReports/agencyReports.routes'
import { analyticsRoutes } from '../modules/analytics/analytics.routes'
import { authRoutes } from '../modules/auth/auth.routes'
import { civicRoutes } from '../modules/civic/civic.routes'
import { forumRoutes } from '../modules/forums/forums.routes'
import { issueRoutes } from '../modules/issues/issues.routes'
import { notificationRoutes } from '../modules/notifications/notifications.routes'
import { openDataRoutes } from '../modules/openData/openData.routes'
import { requestRoutes, trackingRoutes } from '../modules/requests/requests.routes'
import { geocodeRoutes, healthRoutes } from '../modules/system/system.routes'
import { userRoutes } from '../modules/users/users.routes'
import { verificationRoutes } from '../modules/verification/verification.routes'

export function apiRoutes(authLimit: number): Router {
  // One shared counter for everything that checks a password or an identity.
  const attempts = limiter(authLimit)
  return Router()
    .use('/health', healthRoutes())
    .get('/docs.json', (_req, res) => {
      res.json(openApiDocument())
    })
    .use('/auth', authRoutes(attempts))
    .use('/me', userRoutes(attempts))
    .use('/issues', issueRoutes())
    .use('/agency-reports', agencyReportRoutes())
    .use('/notifications', notificationRoutes())
    .use('/forums', forumRoutes())
    .use('/service-requests', requestRoutes())
    .use('/tracking', trackingRoutes())
    .use('/civic', civicRoutes())
    .use('/analytics', analyticsRoutes())
    .use('/open-data', openDataRoutes())
    .use('/verification', verificationRoutes(attempts))
    .use('/geocode', geocodeRoutes())
    .use('/admin', adminRoutes())
    .use(unknownRoute)
}
