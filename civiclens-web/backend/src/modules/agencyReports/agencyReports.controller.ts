import type { Request, Response } from 'express'
import {
  agencyMessageSchema, agencyPlaceQuery, agencyPlaceSchema, agencyPlaceUpdateSchema, agencyReportListQuery,
  agencyReportStatusSchema, createAgencyReportSchema, revealIdentitySchema,
} from '@civiclens/shared'
import { currentUser } from '../../middleware/session'
import { contextOf, idParam, ok } from '../../utils/http'
import { EVIDENCE_ROOT, discardIncoming, storeEvidence, type IncomingFile } from './evidence'
import * as reports from './agencyReports.service'
import * as places from './places.service'

const incomingFiles = (req: Request): IncomingFile[] => (Array.isArray(req.files) ? req.files : [])

export async function create(req: Request, res: Response) {
  const files = incomingFiles(req)
  try {
    const data = createAgencyReportSchema().parse(req.body)
    const evidence = await storeEvidence(files)
    ok(res, await reports.create(currentUser(req), data, evidence, contextOf(req)), { status: 201 })
  } finally {
    await discardIncoming(files)
  }
}

export async function listMine(req: Request, res: Response) {
  const { items, meta } = await reports.listMine(currentUser(req), agencyReportListQuery.parse(req.query))
  ok(res, items, { meta })
}

export async function list(req: Request, res: Response) {
  const { items, meta } = await reports.listForHandler(currentUser(req), agencyReportListQuery.parse(req.query))
  ok(res, items, { meta })
}

export async function detail(req: Request, res: Response) {
  ok(res, await reports.detail(currentUser(req), idParam(req), contextOf(req)))
}

/** Evidence is sent as a download and is never cached; pages may still show it in <img> or <video>. */
export async function evidence(req: Request, res: Response) {
  const item = await reports.evidenceFile(currentUser(req), idParam(req), idParam(req, 'evidenceId'))
  res.attachment(item.downloadName)
  res.sendFile(item.file, {
    root: EVIDENCE_ROOT,
    dotfiles: 'deny',
    cacheControl: false,
    lastModified: false,
    headers: {
      'Content-Type': item.mimeType,
      'Cache-Control': 'private, no-store',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

export async function updateStatus(req: Request, res: Response) {
  const data = agencyReportStatusSchema.parse(req.body)
  ok(res, await reports.updateStatus(currentUser(req), idParam(req), data, contextOf(req)))
}

export async function addMessage(req: Request, res: Response) {
  const data = agencyMessageSchema.parse(req.body)
  ok(res, await reports.addMessage(currentUser(req), idParam(req), data), { status: 201 })
}

export async function escalate(req: Request, res: Response) {
  ok(res, await reports.escalate(currentUser(req), idParam(req), contextOf(req)))
}

export async function reveal(req: Request, res: Response) {
  const { reason } = revealIdentitySchema.parse(req.body)
  ok(res, await reports.revealReporter(currentUser(req), idParam(req), reason, contextOf(req)))
}

export async function listPlaces(req: Request, res: Response) {
  ok(res, await places.list(currentUser(req), agencyPlaceQuery.parse(req.query)))
}

export async function createPlace(req: Request, res: Response) {
  ok(res, await places.create(currentUser(req), agencyPlaceSchema.parse(req.body), contextOf(req)), { status: 201 })
}

export async function updatePlace(req: Request, res: Response) {
  const data = agencyPlaceUpdateSchema.parse(req.body)
  ok(res, await places.update(currentUser(req), idParam(req), data, contextOf(req)))
}
