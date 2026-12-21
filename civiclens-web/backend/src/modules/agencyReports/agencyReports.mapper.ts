import {
  AGENCY_INFO, agencyCategoryLabel, canEscalate, nextAgencyStatuses, type AgencyPlaceDto, type AgencyReportDto,
  type AgencyReportSummaryDto,
} from '@civiclens/shared'
import type { AgencyPlace, User } from '../../generated/prisma/client'
import { iso, isoOrNull } from '../../utils/dates'
import type { FullReport, ListedReport } from './agencyReports.repository'

export const evidenceUrl = (reportId: string, evidenceId: string) =>
  `/api/v1/agency-reports/${reportId}/evidence/${evidenceId}`

export function toPlaceDto(p: AgencyPlace): AgencyPlaceDto {
  return { id: p.id, agency: p.agency, kind: p.kind, name: p.name, region: p.region, address: p.address, active: p.active }
}

export function toSummaryDto(r: ListedReport): AgencyReportSummaryDto {
  return {
    id: r.id,
    trackingCode: r.trackingCode,
    agency: r.agency,
    category: r.category,
    categoryLabel: agencyCategoryLabel(r.agency, r.category),
    status: r.status,
    isAnonymous: r.isAnonymous,
    region: r.region,
    placeName: r.place?.name ?? null,
    evidenceCount: r._count.evidence,
    incidentAt: iso(r.incidentAt),
    escalatedAt: isoOrNull(r.escalatedAt),
    createdAt: iso(r.createdAt),
    updatedAt: iso(r.updatedAt),
  }
}

export type Viewer = 'reporter' | 'handler'

/** Handlers never learn who wrote an anonymous report; reporters never learn which officer handled it. */
function messageAuthor(m: FullReport['messages'][number], viewer: Viewer, reader: User, agencyName: string): string {
  if (viewer === 'reporter') return m.fromReporter ? 'You' : agencyName
  if (m.fromReporter) return 'Reporter'
  if (m.authorId === reader.id) return 'You'
  return m.author?.displayName ?? 'Former officer'
}

export function toReportDto(r: FullReport, viewer: Viewer, reader: User, isAdmin: boolean): AgencyReportDto {
  const agencyName = AGENCY_INFO[r.agency].name
  const showReporter = viewer === 'handler' && !r.isAnonymous && r.reporter !== null
  return {
    ...toSummaryDto({ ...r, _count: { evidence: r.evidence.length } }),
    viewer,
    description: r.description,
    latitude: r.latitude,
    longitude: r.longitude,
    address: r.address,
    place: r.place ? toPlaceDto(r.place) : null,
    reporter: showReporter
      ? { name: r.reporter!.displayName, email: r.reporter!.email, phoneNumber: r.reporter!.phoneNumber }
      : null,
    canReveal: viewer === 'handler' && isAdmin && r.isAnonymous && r.reporterId !== null,
    canEscalate: viewer === 'reporter' && canEscalate(r),
    nextStatuses: viewer === 'handler' ? [...nextAgencyStatuses(r.status)] : [],
    evidence: r.evidence.map((e) => ({
      id: e.id, kind: e.kind, mimeType: e.mimeType, size: e.size, url: evidenceUrl(r.id, e.id),
    })),
    messages: r.messages.map((m) => ({
      id: m.id,
      from: messageAuthor(m, viewer, reader, agencyName),
      mine: viewer === 'reporter' ? m.fromReporter : m.authorId === reader.id,
      body: m.body,
      createdAt: iso(m.createdAt),
    })),
    timeline: r.events.map((e) => ({
      id: e.id, kind: e.kind, status: e.status, note: e.note, createdAt: iso(e.createdAt),
    })),
  }
}
