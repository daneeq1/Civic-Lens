import {
  canManageIssue, getConstituencyWithMP, getLocalGovernmentOffice, ROLE_LABELS,
  type AgencyUpdateDto, type CommentDto, type DepartmentCode, type IssueDetailDto, type IssueDto,
} from '@civiclens/shared'
import type { AgencyUpdate, User } from '../../generated/prisma/client'
import { isAdmin } from '../../middleware/session'
import { imageUrl } from '../../services/images'
import { dayOrNull, iso, isoOrNull } from '../../utils/dates'
import { FORMER_USER } from '../users/users.mapper'
import type { CommentRow, findDetail, IssueRow } from './issues.repository'

export const ANONYMOUS = 'Anonymous'
type DetailRow = NonNullable<Awaited<ReturnType<typeof findDetail>>>

/** This person reported the issue anonymously, so nothing may connect them to it. */
export const isHiddenReporter = (issue: { isAnonymous: boolean; reporterId: string | null }, userId: string) =>
  issue.isAnonymous && issue.reporterId === userId

export function toIssueDto(i: IssueRow, viewer?: User): IssueDto {
  const isMine = !!viewer && i.reporterId === viewer.id
  return {
    id: i.id,
    trackingCode: i.trackingCode,
    title: i.title,
    description: i.description,
    category: i.category,
    status: i.status,
    latitude: i.latitude,
    longitude: i.longitude,
    address: i.address,
    district: i.district,
    region: i.region,
    constituency: i.constituency,
    mp: getConstituencyWithMP(i.constituency)?.mp ?? null,
    localGovernmentOffice: getLocalGovernmentOffice(i),
    imageUrls: i.images.map((image) => imageUrl(image.file)),
    reporterId: i.isAnonymous && !isMine ? null : i.reporterId,
    reporterName: i.isAnonymous ? ANONYMOUS : (i.reporter?.displayName ?? FORMER_USER),
    isAnonymous: i.isAnonymous,
    assignedTo: i.assignedTo,
    department: i.department as DepartmentCode,
    priority: i.priority,
    dueAt: iso(i.dueAt),
    upvotes: i._count.votes,
    commentCount: i._count.comments,
    hasUpvoted: i.votes.length > 0,
    createdAt: iso(i.createdAt),
    updatedAt: iso(i.updatedAt),
    acknowledgedAt: isoOrNull(i.acknowledgedAt),
    resolvedAt: isoOrNull(i.resolvedAt),
    resolutionNotes: i.resolutionNotes,
  }
}

/** Reporters may withdraw a report until somebody has started to act on it. */
export const canDeleteIssue = (user: User, issue: { reporterId: string | null; status: string }) =>
  isAdmin(user) || (issue.reporterId === user.id && issue.status === 'submitted')

export function toIssueDetailDto(i: DetailRow, viewer?: User): IssueDetailDto {
  /** Naming the reporter in the history would undo their choice to stay anonymous. */
  const byName = (action: DetailRow['actions'][number]) => {
    if (i.isAnonymous && action.userId === i.reporterId) return ANONYMOUS
    if (!action.user) return action.action === 'auto_routed' ? 'CivicLens' : FORMER_USER
    return `${action.user.displayName} (${ROLE_LABELS[action.user.role]})`
  }
  return {
    ...toIssueDto(i, viewer),
    canManage: !!viewer && canManageIssue(viewer, i),
    canDelete: !!viewer && canDeleteIssue(viewer, i),
    agencyUpdates: i.agencyUpdates.map(toAgencyUpdateDto),
    history: i.actions.map((a) => ({
      id: a.id,
      action: a.action,
      note: a.note,
      byName: byName(a),
      createdAt: iso(a.createdAt),
    })),
  }
}

export function toCommentDto(
  c: CommentRow,
  issue: { isAnonymous: boolean; reporterId: string | null },
  viewer?: User,
): CommentDto {
  // The reporter of an anonymous issue would otherwise reveal themselves by answering.
  const hidden = c.userId !== null && isHiddenReporter(issue, c.userId)
  return {
    id: c.id,
    userId: hidden && c.userId !== viewer?.id ? '' : (c.userId ?? ''),
    userName: hidden ? `${ANONYMOUS} (reporter)` : (c.user?.displayName ?? FORMER_USER),
    userPhotoUrl: !hidden && c.user?.photoFile ? imageUrl(c.user.photoFile) : null,
    content: c.content,
    isOfficial: c.isOfficial && !hidden,
    isEdited: c.editedAt !== null,
    isMine: !!viewer && c.userId === viewer.id,
    createdAt: iso(c.createdAt),
  }
}

export function toAgencyUpdateDto(u: AgencyUpdate): AgencyUpdateDto {
  return {
    id: u.id,
    agencyName: u.agencyName,
    status: u.status,
    message: u.message,
    contactPerson: u.contactPerson,
    contactPhone: u.contactPhone,
    contactEmail: u.contactEmail,
    completion: u.completion,
    estimatedCompletionDate: dayOrNull(u.estimatedCompletionDate),
    createdAt: iso(u.createdAt),
    updatedAt: iso(u.updatedAt),
  }
}
