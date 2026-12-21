/** Comments and agency progress updates on an issue. */
import { canManageIssue, commentSchema, agencyUpdateSchema, agencyUpdatePatchSchema, agencyStatusMeta } from '@civiclens/shared'
import type { z } from 'zod'
import { prisma } from '../../database/prisma'
import type { User } from '../../generated/prisma/client'
import { isAdmin } from '../../middleware/session'
import { audit } from '../../services/audit'
import { notify } from '../../services/notifier'
import { recordActivity } from '../../services/points'
import { fromDay } from '../../utils/dates'
import { forbidden, notFound } from '../../utils/errors'
import { pageMeta, paging, type Page, type RequestContext } from '../../utils/http'
import { isHiddenReporter, toAgencyUpdateDto, toCommentDto } from './issues.mapper'
import * as repo from './issues.repository'
import { auditOnIssue, issueLink, managedIssue } from './issues.service'

type Content = z.output<typeof commentSchema>

async function issueOr404(id: string) {
  const issue = await repo.find(id)
  if (!issue) throw notFound('Issue')
  return issue
}

export async function listComments(issueId: string, page: Page, viewer?: User) {
  const issue = await issueOr404(issueId)
  const [rows, total] = await repo.comments(issueId, paging(page))
  return { items: rows.map((c) => toCommentDto(c, issue, viewer)), meta: pageMeta(page, total) }
}

export async function addComment(user: User, issueId: string, { content }: Content, ctx: RequestContext) {
  const issue = await issueOr404(issueId)
  // Only officials who are responsible for this issue speak with the OFFICIAL badge.
  const isOfficial = canManageIssue(user, issue) && !isHiddenReporter(issue, user.id)
  const comment = await prisma.$transaction(async (tx) => {
    const created = await repo.createComment(tx, { issueId, userId: user.id, content, isOfficial })
    await recordActivity(tx, user.id)
    return created
  })
  await auditOnIssue(ctx, user, issue, {
    event: 'issueCommented',
    description: `Commented on issue ${issue.trackingCode}`,
  })
  if (issue.reporterId !== user.id) {
    await notify([issue.reporterId], {
      title: isOfficial ? 'Official response to your report' : 'New comment on your report',
      body: `${user.displayName} commented on "${issue.title}".`,
      link: issueLink(issueId),
    })
  }
  return toCommentDto(comment, issue, user)
}

async function commentOr404(issueId: string, id: string) {
  const comment = await repo.findComment(id)
  if (!comment || comment.issueId !== issueId) throw notFound('Comment')
  return comment
}

export async function editComment(user: User, issueId: string, id: string, { content }: Content) {
  const comment = await commentOr404(issueId, id)
  if (comment.userId !== user.id) throw forbidden('You can only edit your own comments')
  return toCommentDto(await repo.editComment(id, content), await issueOr404(issueId), user)
}

export async function removeComment(user: User, issueId: string, id: string, ctx: RequestContext): Promise<void> {
  const comment = await commentOr404(issueId, id)
  const moderated = comment.userId !== user.id
  if (moderated && !isAdmin(user)) throw forbidden('You can only delete your own comments')
  await repo.removeComment(id)
  if (moderated) {
    await audit(ctx, { event: 'adminAction', severity: 'warning', userId: user.id, description: `Deleted comment ${id}` })
  }
}

type UpdateData = z.output<typeof agencyUpdateSchema>
type PatchData = z.output<typeof agencyUpdatePatchSchema>
const withDate = <T extends { estimatedCompletionDate?: string | null | undefined }>({ estimatedCompletionDate, ...rest }: T) => ({
  ...rest,
  ...(estimatedCompletionDate !== undefined && {
    estimatedCompletionDate: estimatedCompletionDate && fromDay(estimatedCompletionDate),
  }),
})

export async function addUpdate(user: User, issueId: string, data: UpdateData, ctx: RequestContext) {
  const issue = await managedIssue(user, issueId)
  const update = await repo.createAgencyUpdate({ ...withDate(data), issueId, authorId: user.id })
  await audit(ctx, {
    event: 'issueUpdated',
    userId: user.id,
    description: `Agency update on issue ${issue.trackingCode}: ${agencyStatusMeta(data.status).label}`,
  })
  if (issue.reporterId !== user.id) {
    await notify([issue.reporterId], {
      title: 'Progress on your report',
      body: `${data.agencyName}: ${data.message}`.slice(0, 300),
      link: issueLink(issueId),
    })
  }
  return toAgencyUpdateDto(update)
}

async function ownUpdate(user: User, issueId: string, id: string) {
  await managedIssue(user, issueId)
  const update = await repo.findAgencyUpdate(issueId, id)
  if (!update) throw notFound('Update')
  if (update.authorId !== user.id && !isAdmin(user)) throw forbidden('You can only change your own updates')
  return update
}

export async function editUpdate(user: User, issueId: string, id: string, data: PatchData) {
  await ownUpdate(user, issueId, id)
  return toAgencyUpdateDto(await repo.editAgencyUpdate(id, withDate(data)))
}

export async function removeUpdate(user: User, issueId: string, id: string, ctx: RequestContext): Promise<void> {
  await ownUpdate(user, issueId, id)
  await repo.removeAgencyUpdate(id)
  await audit(ctx, { event: 'issueUpdated', severity: 'warning', userId: user.id, description: `Deleted agency update ${id}` })
}

