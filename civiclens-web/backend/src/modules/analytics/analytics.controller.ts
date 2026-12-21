import type { Request, Response } from 'express'
import { z } from 'zod'
import { analyticsQuery } from '@civiclens/shared'
import { currentUser } from '../../middleware/session'
import { audit } from '../../services/audit'
import { dayString } from '../../utils/dates'
import { contextOf, ok } from '../../utils/http'
import { analytics } from './analytics.service'
import { csvReport, excelReport } from './report'

const exportQuery = analyticsQuery.extend({
  format: z.enum(['csv', 'xlsx']).default('csv'),
  /** Excel files always hold both. */
  report: z.enum(['summary', 'issues']).default('summary'),
})

export async function overview(req: Request, res: Response) {
  ok(res, await analytics(analyticsQuery.parse(req.query).period))
}

export async function download(req: Request, res: Response) {
  const { period, format, report } = exportQuery.parse(req.query)
  const content = format === 'xlsx' ? await excelReport(period) : await csvReport(period, report)
  await audit(contextOf(req), {
    event: 'dataExported',
    userId: currentUser(req).id,
    description: `Analytics exported (${period}, ${format})`,
  })
  const name = `civiclens-${format === 'xlsx' ? 'analytics' : report}-${period}-${dayString(new Date())}.${format}`
  res.attachment(name).send(content)
}
