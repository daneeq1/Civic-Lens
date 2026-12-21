import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { Router, type Request, type Response } from 'express'
import { z } from 'zod'
import { exportLimiter } from '../../middleware/rateLimit'
import { ok } from '../../utils/http'
import * as service from './openData.service'

async function issues(req: Request, res: Response) {
  const { items, meta } = await service.issues(service.publicIssueQuery.parse(req.query))
  ok(res, items, { meta })
}

async function download(req: Request, res: Response) {
  const { format } = z.object({ format: z.enum(['csv', 'json']).default('csv') }).parse(req.query)
  await service.countDownload()
  res.attachment(`civiclens-issues.${format}`)
  await pipeline(Readable.from(format === 'csv' ? service.csvChunks() : service.jsonChunks()), res)
}

/** Public: open data needs no account, only the general request limit. */
export function openDataRoutes(): Router {
  return Router()
    .get('/datasets', async (_req, res) => ok(res, await service.datasets()))
    .get('/issues', issues)
    .get('/issues/download', exportLimiter(), download)
    .get('/statistics', async (_req, res) => ok(res, await service.statistics()))
    .get('/trends', async (_req, res) => ok(res, await service.trends()))
}
