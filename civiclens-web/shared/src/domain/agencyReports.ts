/**
 * Confidential reports to the Ghana Police Service and the Ghana Immigration Service.
 * They stay inside CivicLens: nothing here forwards a report to an agency's own systems.
 */
export const AGENCIES = ['police', 'immigration'] as const
export type Agency = (typeof AGENCIES)[number]

export const AGENCY_PLACE_KINDS = ['police_station', 'immigration_office', 'border_checkpoint'] as const
export type AgencyPlaceKind = (typeof AGENCY_PLACE_KINDS)[number]

export interface AgencyInfo {
  name: string
  shortName: string
  summary: string
  trackingPrefix: 'POL' | 'GIS'
  placeKinds: readonly AgencyPlaceKind[]
}

export const AGENCY_INFO: Record<Agency, AgencyInfo> = {
  police: {
    name: 'Ghana Police Service',
    shortName: 'Police',
    summary: 'Crimes, violence, road incidents, missing persons and police misconduct.',
    trackingPrefix: 'POL',
    placeKinds: ['police_station'],
  },
  immigration: {
    name: 'Ghana Immigration Service',
    shortName: 'Immigration',
    summary: 'Border management and the entry, residence, employment and exit of foreign nationals.',
    trackingPrefix: 'GIS',
    placeKinds: ['immigration_office', 'border_checkpoint'],
  },
}

export const PLACE_KIND_LABELS: Record<AgencyPlaceKind, string> = {
  police_station: 'Police station',
  immigration_office: 'Immigration office',
  border_checkpoint: 'Border checkpoint',
}

/** The Ministry of the Interior lists these police emergency numbers. */
export const POLICE_EMERGENCY_NUMBERS = ['191', '18555'] as const

export interface AgencyCategory {
  key: string
  label: string
}

const POLICE_CATEGORIES: readonly AgencyCategory[] = [
  { key: 'theft_robbery', label: 'Theft and robbery' },
  { key: 'assault_violence', label: 'Assault and violence' },
  { key: 'domestic_violence', label: 'Domestic violence' },
  { key: 'police_misconduct', label: 'Police misconduct' },
  { key: 'police_corruption', label: 'Police bribery and corruption' },
  { key: 'cybercrime_fraud', label: 'Cybercrime and online fraud' },
  { key: 'road_accident', label: 'Road accidents' },
  { key: 'traffic_violation', label: 'Traffic violations' },
  { key: 'missing_person', label: 'Missing persons' },
  { key: 'property_destruction', label: 'Property destruction' },
  { key: 'threats_harassment', label: 'Threats and harassment' },
  { key: 'other_crime', label: 'Other criminal activities' },
]

const IMMIGRATION_CATEGORIES: readonly AgencyCategory[] = [
  { key: 'officer_misconduct', label: 'Immigration officer misconduct' },
  { key: 'bribery_corruption', label: 'Bribery and corruption' },
  { key: 'human_trafficking', label: 'Suspected human trafficking' },
  { key: 'migrant_smuggling', label: 'Migrant smuggling concerns' },
  { key: 'border_security', label: 'Border security concerns' },
  { key: 'document_fraud', label: 'Suspected immigration document fraud' },
  { key: 'passport_visa_service', label: 'Passport or visa service complaints' },
  { key: 'migrant_exploitation', label: 'Workplace exploitation of migrants' },
  { key: 'service_delays', label: 'Immigration service delays' },
  { key: 'harassment_discrimination', label: 'Harassment or discrimination' },
  { key: 'unauthorized_activity', label: 'Unauthorized immigration-related activities' },
  { key: 'general_complaint', label: 'General immigration complaints' },
]

const CATEGORIES: Record<Agency, readonly AgencyCategory[]> = {
  police: POLICE_CATEGORIES,
  immigration: IMMIGRATION_CATEGORIES,
}

export function categoriesFor(agency: Agency): readonly AgencyCategory[] {
  return CATEGORIES[agency]
}

export function agencyCategoryLabel(agency: Agency, key: string): string {
  return CATEGORIES[agency].find((c) => c.key === key)?.label ?? key
}

export const AGENCY_REPORT_STATUSES = ['submitted', 'under_review', 'investigating', 'resolved', 'closed'] as const
export type AgencyReportStatus = (typeof AGENCY_REPORT_STATUSES)[number]

export const AGENCY_STATUS_LABELS: Record<AgencyReportStatus, string> = {
  submitted: 'Submitted',
  under_review: 'Under review',
  investigating: 'Investigating',
  resolved: 'Resolved',
  closed: 'Closed',
}

const NEXT_STATUSES: Record<AgencyReportStatus, readonly AgencyReportStatus[]> = {
  submitted: ['under_review', 'closed'],
  under_review: ['investigating', 'resolved', 'closed'],
  investigating: ['resolved', 'closed'],
  resolved: ['under_review', 'closed'],
  closed: ['under_review'],
}

/** Where a handler may move a report next; resolved and closed reports can be reopened. */
export function nextAgencyStatuses(status: AgencyReportStatus): readonly AgencyReportStatus[] {
  return NEXT_STATUSES[status]
}

export const ESCALATION_WAIT_DAYS = 7
const DAY_MS = 86_400_000

export interface EscalationState {
  status: AgencyReportStatus
  createdAt: Date
  escalatedAt: Date | null
}

/** A reporter may escalate once, when an open report has waited a week. */
export function canEscalate(report: EscalationState, now: Date = new Date()): boolean {
  if (report.escalatedAt) return false
  if (report.status === 'resolved' || report.status === 'closed') return false
  return now.getTime() - report.createdAt.getTime() >= ESCALATION_WAIT_DAYS * DAY_MS
}

export const EVIDENCE_KINDS = ['photo', 'video', 'document'] as const
export type EvidenceKind = (typeof EVIDENCE_KINDS)[number]

export const EVIDENCE_TYPES: Record<EvidenceKind, readonly string[]> = {
  photo: ['image/jpeg', 'image/png', 'image/webp'],
  video: ['video/mp4', 'video/quicktime', 'video/webm'],
  document: ['application/pdf'],
}

export const EVIDENCE_LIMITS = {
  maxFiles: 6,
  maxVideos: 2,
  maxPhotoMB: 5,
  maxDocumentMB: 10,
  maxVideoMB: 50,
} as const

export const EVIDENCE_MAX_MB: Record<EvidenceKind, number> = {
  photo: EVIDENCE_LIMITS.maxPhotoMB,
  video: EVIDENCE_LIMITS.maxVideoMB,
  document: EVIDENCE_LIMITS.maxDocumentMB,
}

export function evidenceKindOf(mimeType: string): EvidenceKind | null {
  const type = mimeType.toLowerCase()
  return EVIDENCE_KINDS.find((kind) => EVIDENCE_TYPES[kind].includes(type)) ?? null
}

export const EVIDENCE_ACCEPT = EVIDENCE_KINDS.flatMap((kind) => EVIDENCE_TYPES[kind]).join(',')

export const AGENCY_OFFICER_ROLES = ['police_officer', 'immigration_officer'] as const
export type AgencyOfficerRole = (typeof AGENCY_OFFICER_ROLES)[number]

const ROLE_AGENCY: Record<AgencyOfficerRole, Agency> = {
  police_officer: 'police',
  immigration_officer: 'immigration',
}

export function agencyOfRole(role: string): Agency | null {
  return ROLE_AGENCY[role as AgencyOfficerRole] ?? null
}

export interface AgencyHandler {
  role: string
  officialApproved: boolean
}

/**
 * Approved officers read their own agency's reports; approved administrators read all of them.
 * Officer roles grant nothing else: they are not official roles.
 */
export function canHandleAgencyReports(user: AgencyHandler, agency: Agency): boolean {
  if (!user.officialApproved) return false
  return user.role === 'admin' || agencyOfRole(user.role) === agency
}
