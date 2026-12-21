import {
  AGENCIES, AGENCY_INFO, AGENCY_STATUS_LABELS, canEscalate, canHandleAgencyReports, nextAgencyStatuses,
  type Agency, type AgencyReportDto, type AgencyReporterDto, type CreateAgencyReportData, agencyMessageSchema,
  agencyReportListQuery, agencyReportStatusSchema,
} from '@civiclens/shared'
import type { z } from 'zod'
import { prisma } from '../../database/prisma'
import type { User } from '../../generated/prisma/client'
import { audit } from '../../services/audit'
import { notify } from '../../services/notifier'
import { nextTrackingCode } from '../../services/trackingCode'
import { badRequest, conflict, forbidden, notFound } from '../../utils/errors'
import { pageMeta, type RequestContext } from '../../utils/http'
import { isAdmin } from '../../middleware/session'
import { deleteEvidence, type StoredEvidence } from './evidence'
import { toReportDto, toSummaryDto, type Viewer } from './agencyReports.mapper'
import * as repo from './agencyReports.repository'

type ListQuery = z.output<typeof agencyReportListQuery>
type StatusData = z.output<typeof agencyReportStatusSchema>
type MessageData = z.output<typeof agencyMessageSchema>

export const reporterLink = (id: string) => `/confidential-reports/${id}`

/** The agencies whose reports this person may handle. */
export const handledAgencies = (user: User): Agency[] => AGENCIES.filter((a) => canHandleAgencyReports(user, a))

/** Nobody handles their own report: an officer who reports is a reporter like anyone else. */
function viewerOf(user: User, report: { agency: Agency; reporterId: string | null }): Viewer | null {
  if (report.reporterId === user.id) return 'reporter'
  return canHandleAgencyReports(user, report.agency) ? 'handler' : null
}

async function loadFor(user: User, id: string, wanted?: Viewer) {
  const report = await repo.findFull(id)
  const viewer = report ? viewerOf(user, report) : null
  // A report the reader may not see is reported as missing, so its existence is not revealed.
  if (!report || !viewer || (wanted && viewer !== wanted)) throw notFound('Report')
  return { report, viewer }
}

async function checkPlace(agency: Agency, placeId: string | undefined): Promise<void> {
  if (!placeId) return
  const place = await repo.findPlace(placeId)
  if (!place || !place.active || place.agency !== agency) {
    throw badRequest('Please choose a place from the list', { placeId: 'Please choose a place from the list' })
  }
}

export async function create(
  user: User, data: CreateAgencyReportData, evidence: readonly StoredEvidence[], ctx: RequestContext,
): Promise<AgencyReportDto> {
  await checkPlace(data.agency, data.placeId)
  // Field by field, so that nothing else from the form reaches the database.
  const fields = {
    agency: data.agency, category: data.category, description: data.description, incidentAt: data.incidentAt,
    latitude: data.latitude ?? null, longitude: data.longitude ?? null, address: data.address ?? null,
    region: data.region ?? null, placeId: data.placeId ?? null, isAnonymous: data.isAnonymous,
  }
  try {
    const id = await prisma.$transaction(async (tx) => {
      const trackingCode = await nextTrackingCode(tx, AGENCY_INFO[data.agency].trackingPrefix)
      const report = await tx.agencyReport.create({
        data: {
          ...fields,
          trackingCode,
          reporterId: user.id,
          evidence: { create: evidence.map((e) => ({ ...e })) },
          events: { create: { kind: 'submitted', status: 'submitted' } },
        },
      })
      return report.id
    })
    const { report } = await loadFor(user, id)
    await audit(ctx, {
      event: 'agencyReportCreated', userId: user.id, description: `Confidential report ${report.trackingCode} submitted`,
    })
    await notify(await repo.officerIds(report.agency), {
      title: 'New confidential report',
      body: `A new ${AGENCY_INFO[report.agency].name} report is waiting. Sign in to CivicLens to read it.`,
      link: reporterLink(report.id),
    })
    return toReportDto(report, 'reporter', user, isAdmin(user))
  } catch (error) {
    await deleteEvidence(evidence.map((e) => e.file))
    throw error
  }
}

export async function listMine(user: User, q: ListQuery) {
  const [rows, total] = await repo.listMine(user.id, q)
  return { items: rows.map(toSummaryDto), meta: pageMeta(q, total) }
}

export async function listForHandler(user: User, q: ListQuery) {
  const agencies = handledAgencies(user)
  if (agencies.length === 0) throw forbidden('Only approved officers can read these reports')
  const [rows, total] = await repo.listForHandler(q, agencies)
  return { items: rows.map(toSummaryDto), meta: pageMeta(q, total) }
}

export async function detail(user: User, id: string, ctx: RequestContext): Promise<AgencyReportDto> {
  const { report, viewer } = await loadFor(user, id)
  if (viewer === 'handler') {
    await audit(ctx, { event: 'agencyReportViewed', userId: user.id, description: `Opened report ${report.trackingCode}` })
  }
  return toReportDto(report, viewer, user, isAdmin(user))
}

/** Returns the stored file name after the same check as the report itself. */
export async function evidenceFile(user: User, id: string, evidenceId: string) {
  const { report } = await loadFor(user, id)
  const item = report.evidence.find((e) => e.id === evidenceId)
  if (!item) throw notFound('File')
  const position = report.evidence.indexOf(item) + 1
  const extension = item.file.split('.').pop()
  return { file: item.file, mimeType: item.mimeType, downloadName: `${report.trackingCode}-${position}.${extension}` }
}

export async function updateStatus(user: User, id: string, data: StatusData, ctx: RequestContext) {
  const { report } = await loadFor(user, id, 'handler')
  if (!nextAgencyStatuses(report.status).includes(data.status)) {
    const from = AGENCY_STATUS_LABELS[report.status]
    throw conflict(`A report that is ${from.toLowerCase()} cannot be moved to ${AGENCY_STATUS_LABELS[data.status].toLowerCase()}`)
  }
  await prisma.$transaction([
    prisma.agencyReport.update({ where: { id }, data: { status: data.status } }),
    prisma.agencyReportEvent.create({
      data: { reportId: id, kind: 'status_changed', status: data.status, note: data.note ?? null, actorId: user.id },
    }),
  ])
  await audit(ctx, {
    event: 'agencyReportStatusChanged',
    userId: user.id,
    description: `Report ${report.trackingCode}: ${report.status} → ${data.status}`,
  })
  await notify([report.reporterId], {
    title: 'Report update',
    body: `Your confidential report ${report.trackingCode} is now: ${AGENCY_STATUS_LABELS[data.status]}.`,
    link: reporterLink(id),
  })
  return detail(user, id, ctx)
}

export async function addMessage(user: User, id: string, data: MessageData) {
  const { report, viewer } = await loadFor(user, id)
  const fromReporter = viewer === 'reporter'
  await prisma.agencyReportMessage.create({ data: { reportId: id, authorId: user.id, fromReporter, body: data.body } })
  const handlers = await repo.handlerIds(id)
  const recipients = fromReporter ? (handlers.length > 0 ? handlers : await repo.officerIds(report.agency)) : [report.reporterId]
  await notify(recipients.filter((r) => r !== user.id), {
    title: 'New message',
    body: `There is a new message about confidential report ${report.trackingCode}. Sign in to CivicLens to read it.`,
    link: reporterLink(id),
  })
  const updated = await loadFor(user, id)
  return toReportDto(updated.report, updated.viewer, user, isAdmin(user)).messages.at(-1)!
}

export async function escalate(user: User, id: string, ctx: RequestContext): Promise<AgencyReportDto> {
  const { report } = await loadFor(user, id, 'reporter')
  if (!canEscalate(report)) {
    throw conflict('You can escalate a report once, when it has been open for a week without being resolved')
  }
  const now = new Date()
  await prisma.$transaction([
    prisma.agencyReport.update({ where: { id }, data: { escalatedAt: now } }),
    prisma.agencyReportEvent.create({ data: { reportId: id, kind: 'escalated', createdAt: now } }),
  ])
  await audit(ctx, { event: 'agencyReportEscalated', userId: user.id, description: `Report ${report.trackingCode} escalated` })
  await notify([...(await repo.adminIds()), ...(await repo.officerIds(report.agency))], {
    title: 'Report escalated',
    body: `Confidential report ${report.trackingCode} was escalated by its reporter after a week without resolution.`,
    link: reporterLink(id),
  })
  return detail(user, id, ctx)
}

/** Only when the law requires it: every look is kept in the audit log with its reason. */
export async function revealReporter(user: User, id: string, reason: string, ctx: RequestContext): Promise<AgencyReporterDto> {
  if (!isAdmin(user)) throw forbidden('Only administrators can do this')
  const { report } = await loadFor(user, id, 'handler')
  if (!report.reporter) throw notFound('Reporter account')
  await audit(ctx, {
    event: 'reporterIdentityRevealed',
    severity: 'critical',
    userId: user.id,
    description: `Reporter of ${report.trackingCode} revealed. Reason: ${reason}`,
  })
  return { name: report.reporter.displayName, email: report.reporter.email, phoneNumber: report.reporter.phoneNumber }
}
