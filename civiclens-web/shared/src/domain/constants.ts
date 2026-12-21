/** Ported from lib/config/constants/app_constants.dart. */
export const APP_NAME = 'CivicLens'
export const APP_VERSION = '1.0.0'
export const APP_TAGLINE = 'Your Voice in Local Governance'

export const ISSUE_CATEGORIES = ['roads', 'sanitation', 'utilities', 'safety', 'other'] as const
export type IssueCategory = (typeof ISSUE_CATEGORIES)[number]

export const CATEGORY_LABELS: Record<IssueCategory, string> = {
  roads: 'Roads',
  sanitation: 'Sanitation',
  utilities: 'Utilities',
  safety: 'Safety',
  other: 'Other',
}

export const ISSUE_STATUSES = ['submitted', 'acknowledged', 'in_progress', 'resolved'] as const
export type IssueStatus = (typeof ISSUE_STATUSES)[number]

export const STATUS_LABELS: Record<IssueStatus, string> = {
  submitted: 'Submitted',
  acknowledged: 'Acknowledged',
  in_progress: 'In Progress',
  resolved: 'Resolved',
}

export const STATUS_DESCRIPTIONS: Record<IssueStatus, string> = {
  submitted: 'Your report has been received',
  acknowledged: 'Officials are aware of this issue',
  in_progress: 'Work is being done to resolve this',
  resolved: 'This issue has been addressed',
}

export const AGENCY_STATUSES = ['received', 'reviewing', 'in_progress', 'completed', 'on_hold'] as const
export type AgencyStatus = (typeof AGENCY_STATUSES)[number]

const AGENCY_META: Record<AgencyStatus, { label: string; color: string }> = {
  received: { label: 'Received', color: '#2196F3' },
  reviewing: { label: 'Under Review', color: '#FF9800' },
  in_progress: { label: 'In Progress', color: '#FFC107' },
  completed: { label: 'Completed', color: '#4CAF50' },
  on_hold: { label: 'On Hold', color: '#F44336' },
}

export function agencyStatusMeta(status: string): { label: string; color: string } {
  return AGENCY_META[status as AgencyStatus] ?? { label: 'Unknown', color: '#9E9E9E' }
}

export const LIMITS = {
  minTitle: 10,
  maxTitle: 100,
  minDescription: 20,
  maxDescription: 1000,
  maxImagesPerIssue: 5,
  maxImageSizeMB: 5,
  maxComment: 1000,
  defaultPageSize: 20,
  maxPageSize: 100,
  trending: 10,
  /** The original image picker resized to this box at this JPEG quality. */
  imageMaxWidth: 1920,
  imageMaxHeight: 1080,
  imageQuality: 85,
} as const

export const GHANA_MAP = {
  center: [7.9465, -1.0232] as [number, number],
  zoom: 7,
  minZoom: 5,
  maxZoom: 18,
  bounds: { north: 11.1667, south: 4.7389, west: -3.2556, east: 1.1994 },
} as const

export function isWithinGhana(latitude: number, longitude: number): boolean {
  const { north, south, west, east } = GHANA_MAP.bounds
  return latitude >= south && latitude <= north && longitude >= west && longitude <= east
}

export const STATUS_PROGRESS: Record<IssueStatus, number> = {
  submitted: 0.25,
  acknowledged: 0.5,
  in_progress: 0.75,
  resolved: 1,
}

export function statusProgress(status: string): number {
  return STATUS_PROGRESS[status as IssueStatus] ?? 0
}
