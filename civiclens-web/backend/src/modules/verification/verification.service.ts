/**
 * The original app waited two seconds and then approved everybody as "Demo User".
 * Here an administrator compares the details with the card holder's documents.
 */
import {
  ghanaCardSchema, reviewVerificationSchema, verificationQuery, type VerificationDto, type VerificationReviewDto,
} from '@civiclens/shared'
import type { z } from 'zod'
import { prisma } from '../../database/prisma'
import type { User, Verification } from '../../generated/prisma/client'
import { audit } from '../../services/audit'
import { notify } from '../../services/notifier'
import { refreshBadges } from '../../services/points'
import { decrypt, encrypt, keyedHash } from '../../utils/crypto'
import { dayOrNull, fromDay, iso, isoOrNull } from '../../utils/dates'
import { conflict, forbidden, notFound } from '../../utils/errors'
import { pageMeta, paging, type RequestContext } from '../../utils/http'
import * as repo from './verification.repository'

const toDto = (v: Verification | null): VerificationDto => ({
  status: v?.status ?? 'none',
  cardHint: v?.cardHint ?? null,
  reason: v?.reason ?? null,
  submittedAt: isoOrNull(v?.submittedAt ?? null),
  reviewedAt: isoOrNull(v?.reviewedAt ?? null),
})

const toReviewDto = (v: repo.VerificationRow): VerificationReviewDto => ({
  id: v.id,
  userId: v.userId,
  userName: v.user.displayName,
  userEmail: v.user.email,
  cardNumber: v.cardEncrypted ? decrypt(v.cardEncrypted) : null,
  cardHint: v.cardHint,
  dateOfBirth: dayOrNull(v.dateOfBirth),
  phoneNumber: v.phoneNumber,
  status: v.status,
  reason: v.reason,
  submittedAt: iso(v.submittedAt),
  reviewedAt: isoOrNull(v.reviewedAt),
})

export const status = async (user: User) => toDto(await repo.latest(user.id))

export async function submit(user: User, data: z.output<typeof ghanaCardSchema>, ctx: RequestContext) {
  if (user.isVerified) throw conflict('Your identity is already verified')
  if ((await repo.latest(user.id))?.status === 'pending') throw conflict('Your request is already being reviewed')
  const created = await repo.create({
    userId: user.id,
    cardEncrypted: encrypt(data.cardNumber),
    cardHash: keyedHash(data.cardNumber),
    cardHint: `GHA-•••••${data.cardNumber.slice(-6)}`,
    dateOfBirth: fromDay(data.dateOfBirth),
    phoneNumber: data.phoneNumber ?? null,
  })
  await audit(ctx, { event: 'verificationRequested', userId: user.id, description: 'Ghana Card submitted for review' })
  const admins = await prisma.user.findMany({
    where: { role: 'admin', officialApproved: true },
    select: { id: true },
  })
  await notify(
    admins.map((a) => a.id),
    { title: 'Identity check waiting', body: `${user.displayName} asked to be verified.`, link: '/admin/verifications' },
  )
  return toDto(created)
}

export async function listForReview(admin: User, q: z.output<typeof verificationQuery>, ctx: RequestContext) {
  const [rows, total] = await repo.list(q.status, paging(q))
  if (q.status === 'pending' && rows.length > 0) {
    await audit(ctx, {
      event: 'adminAction',
      severity: 'warning',
      userId: admin.id,
      description: `Viewed ${rows.length} pending identity request(s)`,
    })
  }
  return { items: rows.map(toReviewDto), meta: pageMeta(q, total) }
}

export async function review(
  admin: User,
  id: string,
  { decision, reason }: z.output<typeof reviewVerificationSchema>,
  ctx: RequestContext,
): Promise<void> {
  const request = await prisma.$transaction(async (tx) => {
    const found = await repo.find(tx, id)
    if (!found) throw notFound('Request')
    if (found.userId === admin.id) throw forbidden('Another administrator has to review your own request')
    if (decision === 'verified' && (await repo.isCardTaken(tx, found.cardHash, found.userId))) {
      throw conflict('This card already verifies another account')
    }
    const { count } = await repo.decide(tx, id, {
      status: decision,
      reason: reason ?? null,
      reviewerId: admin.id,
      reviewedAt: new Date(),
    })
    if (count === 0) throw conflict('This request was already reviewed')
    if (decision === 'verified') {
      await tx.user.update({ where: { id: found.userId }, data: { isVerified: true } })
      await refreshBadges(tx, found.userId)
    }
    return found
  })
  await audit(ctx, {
    event: 'verificationCompleted',
    severity: 'warning',
    userId: admin.id,
    description: `Identity request of user ${request.userId}: ${decision}`,
  })
  await notify([request.userId], {
    title: decision === 'verified' ? 'Identity verified' : 'Identity could not be verified',
    body: decision === 'verified' ? 'Your Ghana Card was verified.' : `Reason: ${reason}`,
    link: '/verification',
  })
}
