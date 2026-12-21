import { Router } from 'express'
import { requireAdmin, requireUser } from '../../middleware/session'
import { evidenceUpload } from './evidence'
import * as c from './agencyReports.controller'

/**
 * Confidential police and immigration reports. Every route checks, per report, that the reader
 * is its reporter or an approved handler of its agency; officers get no other powers.
 */
export function agencyReportRoutes(): Router {
  return Router()
    .use(requireUser)
    .get('/places', c.listPlaces)
    .post('/places', requireAdmin, c.createPlace)
    .patch('/places/:id', requireAdmin, c.updatePlace)
    .get('/mine', c.listMine)
    .get('/', c.list)
    .post('/', evidenceUpload, c.create)
    .get('/:id', c.detail)
    .get('/:id/evidence/:evidenceId', c.evidence)
    .patch('/:id/status', c.updateStatus)
    .post('/:id/messages', c.addMessage)
    .post('/:id/escalate', c.escalate)
    .post('/:id/reveal', c.reveal)
}
