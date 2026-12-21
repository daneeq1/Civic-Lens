import { Router } from 'express'
import { z } from 'zod'
import { APP_VERSION } from '@civiclens/shared'
import { prisma } from '../../database/prisma'
import { requireUser } from '../../middleware/session'
import { AppError } from '../../utils/errors'
import { ok } from '../../utils/http'
import { reverseGeocode } from './geocode.service'

const point = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
})

export function healthRoutes(): Router {
  return Router()
    .get('/', (_req, res) => ok(res, { status: 'ok', version: APP_VERSION }))
    .get('/ready', async (_req, res) => {
      await prisma.$queryRaw`SELECT 1`.catch(() => {
        throw new AppError(503, 'NOT_READY', 'The database is not available')
      })
      ok(res, { status: 'ready' })
    })
}

export function geocodeRoutes(): Router {
  return Router().get('/reverse', requireUser, async (req, res) => {
    const { latitude, longitude } = point.parse(req.query)
    ok(res, await reverseGeocode(latitude, longitude))
  })
}
