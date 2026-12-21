import {
  DEPARTMENTS, STATUS_LABELS, buildIssueStats, canManageIssue, districtKey, dueDateFor, routeIssue, updateStatusSchema,
  type CreateIssueData, type IssueDetailDto, type IssueDto, type IssueListQuery, type IssueStats, type MapIssueDto,
} from '@civiclens/shared'
import type { z } from 'zod'
import { prisma } from '../../database/prisma'
import type { Issue, Prisma, User } from '../../generated/prisma/client'
import { NOBODY, audit, type AuditInput } from '../../services/audit'
import { deleteImages, saveImages } from '../../services/images'
import { notify } from '../../services/notifier'
import { awardReport, awardVote, recordActivity, refreshBadges } from '../../services/points'
import { nextTrackingCode } from '../../services/trackingCode'
import { forbidden, notFound } from '../../utils/errors'
import { pageMeta, type RequestContext } from '../../utils/http'
import { canDeleteIssue, isHiddenReporter, toIssueDetailDto, toIssueDto } from './issues.mapper'
import * as repo from './issues.repository'

type StatusData = z.output<typeof updateStatusSchema>
export const issueLink = (id: string) => `/issues/${id}`

export async function list(q: IssueListQuery, viewer?: User) {
  const [rows, total] = await repo.list(q, viewer)
  return { items: rows.map((r) => toIssueDto(r, viewer)), meta: pageMeta(q, total) }
}

export async function trending(viewer?: User): Promise<IssueDto[]> {
  return (await repo.trending(viewer)).map((r) => toIssueDto(r, viewer))
}

export const forMap = (q: Pick<IssueListQuery, 'category' | 'status' | 'region'>): Promise<MapIssueDto[]> =>
  repo.forMap(repo.listWhere(q))

export async function stats(where: Prisma.IssueWhereInput = {}): Promise<IssueStats> {
  const [byStatus, byCategory] = await Promise.all([repo.countBy('status', where), repo.countBy('category', where)])
  return buildIssueStats(byStatus, byCategory)
}

export async function detail(id: string, viewer?: User): Promise<IssueDetailDto> {
  const issue = await repo.findDetail(id, viewer?.id)
  if (!issue) throw notFound('Issue')
  return toIssueDetailDto(issue, viewer)
}

/** Keeps the author of an anonymous report out of the audit log, which administrators read and export. */
export function auditOnIssue(
  ctx: RequestContext,
  user: User,
  issue: { isAnonymous: boolean; reporterId: string | null },
  input: Omit<AuditInput, 'userId'>,
): Promise<void> {
  const hidden = isHiddenReporter(issue, user.id)
  return audit(hidden ? NOBODY : ctx, { ...input, userId: hidden ? null : user.id })
}

async function store(user: User, data: CreateIssueData, files: string[]): Promise<Issue> {
  const now = new Date()
  const { department, priority } = routeIssue(data)
  return prisma.$transaction(async (tx) => {
    const issue = await repo.create(tx, {
      ...data,
      trackingCode: await nextTrackingCode(tx, 'ISS', now),
      districtKey: districtKey(data.district),
      constituencyKey: districtKey(data.constituency),
      reporterId: user.id,
      department,
      priority,
      dueAt: dueDateFor(priority, now),
      createdAt: now,
      images: { create: files.map((file, position) => ({ file, position })) },
    })
    await repo.addAction(tx, { issueId: issue.id, userId: user.id, action: 'submitted', createdAt: now })
    await repo.addAction(tx, {
      issueId: issue.id,
      action: 'auto_routed',
      note: `Routed to ${DEPARTMENTS[department]}`,
      createdAt: new Date(now.getTime() + 1),
    })
    await awardReport(tx, user.id, issue)
    await recordActivity(tx, user.id, now)
    return issue
  })
}

export async function create(user: User, data: CreateIssueData, photos: readonly Buffer[], ctx: RequestContext) {
  const files = await saveImages(photos, 'issue')
  const issue = await store(user, data, files).catch(async (error: unknown) => {
    await deleteImages(files)
    throw error
  })
  await auditOnIssue(ctx, user, issue, { event: 'issueCreated', description: `Issue ${issue.trackingCode} reported` })
  const officials = await repo.responsibleOfficials(issue)
  await notify(
    officials.map((o) => o.id).filter((id) => id !== user.id),
    { title: 'New issue in your area', body: `${issue.title} (${issue.constituency})`, link: issueLink(issue.id) },
  )
  return detail(issue.id, user)
}

/** Voting again takes the vote back, as in the original. Points are only given once. */
export async function toggleVote(user: User, id: string, ctx: RequestContext) {
  const result = await prisma.$transaction(async (tx) => {
    if (!(await repo.lock(tx, id))) throw notFound('Issue')
    const issue = await tx.issue.findUniqueOrThrow({ where: { id } })
    const { count: removed } = await repo.removeVote(tx, id, user.id)
    if (removed === 0) {
      await repo.addVote(tx, id, user.id)
      await awardVote(tx, user.id, issue)
      await recordActivity(tx, user.id)
      if (issue.reporterId && issue.reporterId !== user.id) await refreshBadges(tx, issue.reporterId)
    }
    return { hasUpvoted: removed === 0, upvotes: await repo.countVotes(tx, id), code: issue.trackingCode }
  })
  await audit(ctx, {
    event: 'issueVoted',
    userId: user.id,
    description: `${result.hasUpvoted ? 'Upvoted' : 'Removed the upvote from'} issue ${result.code}`,
  })
  return { hasUpvoted: result.hasUpvoted, upvotes: result.upvotes }
}

/** Loads an issue and checks that this official is responsible for it. */
export async function managedIssue(user: User, id: string) {
  const issue = await repo.find(id, user.id)
  if (!issue) throw notFound('Issue')
  if (!canManageIssue(user, issue)) throw forbidden('This issue is outside your area of responsibility')
  return issue
}

function statusChange(issue: Issue, data: StatusData, now: Date): Prisma.IssueUncheckedUpdateInput {
  const { status } = data
  return {
    status,
    acknowledgedAt: status === 'submitted' ? null : (issue.acknowledgedAt ?? now),
    // Reopening an issue clears the date, so that statistics stay correct.
    resolvedAt: status === 'resolved' ? (issue.resolvedAt ?? now) : null,
    ...(data.resolutionNotes !== undefined && { resolutionNotes: data.resolutionNotes }),
    ...(data.assignedTo !== undefined && { assignedTo: data.assignedTo }),
    ...(data.department && { department: data.department }),
  }
}

export async function updateStatus(user: User, id: string, data: StatusData, ctx: RequestContext) {
  const issue = await managedIssue(user, id)
  const changed = data.status !== issue.status
  const note = [
    changed && `${STATUS_LABELS[issue.status]} → ${STATUS_LABELS[data.status]}`,
    data.department && data.department !== issue.department && `Moved to ${DEPARTMENTS[data.department]}`,
    data.assignedTo && data.assignedTo !== issue.assignedTo && `Assigned to ${data.assignedTo}`,
    data.resolutionNotes,
  ].filter(Boolean)

  await prisma.$transaction(async (tx) => {
    await repo.update(tx, id, statusChange(issue, data, new Date()))
    await repo.addAction(tx, {
      issueId: id,
      userId: user.id,
      action: changed ? 'status_changed' : 'updated',
      note: note.join('. ') || null,
    })
  })
  await audit(ctx, {
    event: changed ? 'issueStatusChanged' : 'issueUpdated',
    userId: user.id,
    description: `Issue ${issue.trackingCode}: ${note.join('. ') || 'updated'}`,
  })
  if (changed && issue.reporterId !== user.id) {
    await notify([issue.reporterId], {
      title: `Issue ${STATUS_LABELS[data.status].toLowerCase()}`,
      body: `"${issue.title}" is now ${STATUS_LABELS[data.status]}.`,
      link: issueLink(id),
    })
  }
  return detail(id, user)
}

export async function remove(user: User, id: string, ctx: RequestContext): Promise<void> {
  const issue = await repo.find(id, user.id)
  if (!issue) throw notFound('Issue')
  if (!canDeleteIssue(user, issue)) throw forbidden('A report can no longer be withdrawn once work on it has started')
  await repo.remove(id)
  await deleteImages(issue.images.map((i) => i.file))
  await auditOnIssue(ctx, user, issue, {
    event: 'issueDeleted',
    severity: 'warning',
    description: `Issue ${issue.trackingCode} deleted`,
  })
}
