/** Response shapes shared by the API and the browser. Dates are ISO strings. */
import type { AgencyStatus, IssueCategory, IssueStatus } from './constants'
import type { Agency, AgencyPlaceKind, AgencyReportStatus, EvidenceKind } from './agencyReports'
import type { DepartmentCode, Priority } from './workflow'
import type { UserRole } from './roles'
import type { ServiceStatus } from './services'
import type { IssueStats } from './stats'
import type { Preferences } from '../schemas/auth'
import type { AuditEvent } from '../schemas/admin'

export interface UserDto {
  id: string
  email: string
  displayName: string
  phoneNumber: string | null
  photoUrl: string | null
  role: UserRole
  district: string | null
  region: string | null
  constituency: string | null
  party: string | null
  ministry: string | null
  assemblyRole: string | null
  serviceNumber: string | null
  rank: string | null
  issueCategories: string[]
  officialApproved: boolean
  isVerified: boolean
  status: 'active' | 'suspended'
  preferences: Preferences
  createdAt: string
  lastLoginAt: string | null
}

export interface IssueDto {
  id: string
  trackingCode: string
  title: string
  description: string
  category: IssueCategory
  status: IssueStatus
  latitude: number
  longitude: number
  address: string | null
  district: string | null
  region: string
  constituency: string
  mp: string | null
  localGovernmentOffice: string | null
  imageUrls: string[]
  /** null when anonymous, unless the viewer is the reporter. */
  reporterId: string | null
  reporterName: string
  isAnonymous: boolean
  assignedTo: string | null
  department: DepartmentCode
  priority: Priority
  dueAt: string
  upvotes: number
  commentCount: number
  hasUpvoted: boolean
  createdAt: string
  updatedAt: string
  acknowledgedAt: string | null
  resolvedAt: string | null
  resolutionNotes: string | null
}

export interface IssueDetailDto extends IssueDto {
  canManage: boolean
  canDelete: boolean
  agencyUpdates: AgencyUpdateDto[]
  history: { id: string; action: string; note: string | null; byName: string; createdAt: string }[]
}

export interface MapIssueDto {
  id: string
  title: string
  category: IssueCategory
  status: IssueStatus
  latitude: number
  longitude: number
}

export interface CommentDto {
  id: string
  userId: string
  userName: string
  userPhotoUrl: string | null
  content: string
  isOfficial: boolean
  isEdited: boolean
  isMine: boolean
  createdAt: string
}

export interface AgencyUpdateDto {
  id: string
  agencyName: string
  status: AgencyStatus
  message: string
  contactPerson: string | null
  contactPhone: string | null
  contactEmail: string | null
  completion: number | null
  estimatedCompletionDate: string | null
  createdAt: string
  updatedAt: string
}

export interface NotificationDto {
  id: string
  title: string
  body: string
  link: string | null
  readAt: string | null
  createdAt: string
}

export interface TopicDto {
  id: string
  title: string
  body: string
  category: string
  tags: string[]
  authorId: string
  authorName: string
  authorVerified: boolean
  district: string | null
  views: number
  replies: number
  likes: number
  isPinned: boolean
  hasLiked: boolean
  isFollowing: boolean
  canDelete: boolean
  createdAt: string
}
export interface ReplyDto {
  id: string
  parentId: string | null
  content: string
  authorName: string
  authorVerified: boolean
  likes: number
  hasLiked: boolean
  canDelete: boolean
  createdAt: string
}

export interface ServiceRequestDto {
  id: string
  trackingCode: string
  serviceCode: string
  title: string
  type: string
  department: string
  description: string
  status: ServiceStatus
  assignedTo: string | null
  estimatedCompletion: string | null
  requesterName: string
  createdAt: string
  updatedAt: string
  events: {
    id: string
    kind: 'status' | 'message'
    status: ServiceStatus | null
    message: string | null
    byName: string
    createdAt: string
  }[]
}

export type TrackedItemDto =
  | { kind: 'issue'; id: string; trackingCode: string; title: string; status: IssueStatus; updatedAt: string }
  | { kind: 'request'; id: string; trackingCode: string; title: string; status: ServiceStatus; updatedAt: string }

export interface ProgressDto {
  points: number
  level: number
  levelTitle: string
  pointsToNextLevel: number
  levelProgress: number
  streak: number
  badges: { code: string; name: string; description: string; points: number; earnedAt: string }[]
  recent: { id: string; reason: string; detail: string | null; points: number; createdAt: string }[]
}
export interface ChallengeDto {
  id: string
  title: string
  description: string
  target: number
  current: number
  points: number
  expiresAt: string
  isCompleted: boolean
}
export interface LeaderboardEntryDto {
  rank: number
  displayName: string
  points: number
  issuesReported: number
  badgeCount: number
  isMe: boolean
}
export interface ModuleDto {
  id: string
  title: string
  description: string
  category: string
  content: string[]
  points: number
  iconName: string
  quiz: { id: string; question: string; options: string[] }[]
  bestScore: number | null
}
export interface QuizResultDto {
  correct: number
  total: number
  percentage: number
  passed: boolean
  pointsEarned: number
  newBadges: { name: string; points: number }[]
  review: { question: string; correctAnswer: string; explanation: string; wasCorrect: boolean }[]
}

export interface DataSetDto {
  id: string
  title: string
  description: string
  category: string
  source: string
  sourceUrl: string
  format: string
  tags: string[]
  region: string
  license: string
  downloadCount: number
  isHosted: boolean
  updatedAt: string | null
}

export interface MetricDto {
  value: number | null
  /** Percentage change on the previous period; null when there is nothing to compare. */
  change: number | null
}
export interface AnalyticsDto {
  period: string
  from: string
  to: string
  metrics: { total: MetricDto; resolved: MetricDto; avgResolutionDays: MetricDto; activeUsers: MetricDto }
  timeline: { date: string; reported: number; resolved: number }[]
  trends: {
    title: string
    description: string
    direction: 'up' | 'down' | 'pattern'
    severity: 'High' | 'Medium' | 'Positive'
    category: IssueCategory
  }[]
  categories: { category: IssueCategory; count: number; percent: number }[]
  hotspots: { area: string; region: string; count: number; trend: 'up' | 'down' | 'stable' }[]
  departments: {
    department: DepartmentCode
    total: number
    resolved: number
    rate: number
    avgDays: number | null
    overdue: number
  }[]
  recommendations: { title: string; impact: string; priority: 'High' | 'Medium' }[]
}

export interface AuditEntryDto {
  id: string
  event: AuditEvent
  severity: 'info' | 'warning' | 'critical'
  userId: string | null
  userName: string | null
  description: string
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
}
export interface VerificationDto {
  status: 'none' | 'pending' | 'verified' | 'failed'
  cardHint: string | null
  reason: string | null
  submittedAt: string | null
  reviewedAt: string | null
}
export interface VerificationReviewDto {
  id: string
  userId: string
  userName: string
  userEmail: string
  /** Only present while the request is pending; erased on review. */
  cardNumber: string | null
  cardHint: string
  dateOfBirth: string | null
  phoneNumber: string | null
  status: 'pending' | 'verified' | 'failed'
  reason: string | null
  submittedAt: string
  reviewedAt: string | null
}
export interface AdminOverviewDto {
  stats: IssueStats
  users: number
  pendingOfficials: number
  pendingVerifications: number
  openRequests: number
  overdueIssues: number
}

export interface AgencyPlaceDto {
  id: string
  agency: Agency
  kind: AgencyPlaceKind
  name: string
  region: string
  address: string | null
  active: boolean
}

export interface AgencyEvidenceDto {
  id: string
  kind: EvidenceKind
  mimeType: string
  size: number
  /** Served only to the reporter and the agency's handlers. */
  url: string
}

export interface AgencyMessageDto {
  id: string
  /** "You", the agency's name, "Reporter" or the officer's name, depending on who reads. */
  from: string
  mine: boolean
  body: string
  createdAt: string
}

export interface AgencyEventDto {
  id: string
  kind: 'submitted' | 'status_changed' | 'escalated' | 'place_assigned'
  status: AgencyReportStatus | null
  note: string | null
  createdAt: string
}

/** Only for handlers, and only when the reporter chose to be identified. */
export interface AgencyReporterDto {
  name: string
  email: string
  phoneNumber: string | null
}

export interface AgencyReportSummaryDto {
  id: string
  trackingCode: string
  agency: Agency
  category: string
  categoryLabel: string
  status: AgencyReportStatus
  isAnonymous: boolean
  region: string | null
  placeName: string | null
  evidenceCount: number
  incidentAt: string
  escalatedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface AgencyReportDto extends AgencyReportSummaryDto {
  /** Whether the reader is the reporter or someone handling the report for the agency. */
  viewer: 'reporter' | 'handler'
  description: string
  latitude: number | null
  longitude: number | null
  address: string | null
  place: AgencyPlaceDto | null
  reporter: AgencyReporterDto | null
  /** Whether an administrator may look up who sent an anonymous report. */
  canReveal: boolean
  canEscalate: boolean
  nextStatuses: AgencyReportStatus[]
  evidence: AgencyEvidenceDto[]
  messages: AgencyMessageDto[]
  timeline: AgencyEventDto[]
}
