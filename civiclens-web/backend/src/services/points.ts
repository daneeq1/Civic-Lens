/** Awards points, badges and challenges from what people really did. */
import {
  ACTION_POINTS, BADGES, CHALLENGES, challengeWindow, earnedBadgeCodes, nextStreak,
  type Badge, type ChallengeDefinition,
} from '@civiclens/shared'
import { env } from '../config/env'
import type { Db } from '../database/prisma'
import { DAY_MS } from '../utils/dates'

export type PointReason = 'report' | 'vote' | 'quiz' | 'badge' | 'challenge'
interface Award {
  reason: PointReason
  /** What earned the points; each reason and reference pays out once. */
  refId: string
  points: number
  detail: string
}

const EARLY_DAYS = 30

export async function award(db: Db, userId: string, { reason, refId, points, detail }: Award): Promise<boolean> {
  const { count } = await db.pointEntry.createMany({
    data: [{ userId, reason, refId, points, detail }],
    skipDuplicates: true,
  })
  if (count === 0) return false
  await db.user.update({ where: { id: userId }, data: { points: { increment: points } } })
  return true
}

export async function challengeProgress(db: Db, userId: string, c: ChallengeDefinition, now: Date) {
  const { start, end } = challengeWindow(c.windowDays, now)
  const createdAt = { gte: start, lt: end }
  const counts = {
    reports: () => db.issue.count({ where: { reporterId: userId, createdAt } }),
    votes: () => db.vote.count({ where: { userId, createdAt } }),
    photoReports: () => db.issue.count({ where: { reporterId: userId, createdAt, images: { some: {} } } }),
  }
  const current = await counts[c.metric]()
  return { current: Math.min(current, c.target), start, end }
}

async function awardChallenges(db: Db, userId: string, now: Date): Promise<void> {
  for (const c of CHALLENGES) {
    const { current, start } = await challengeProgress(db, userId, c, now)
    if (current < c.target) continue
    const refId = `${c.id}:${start.toISOString().slice(0, 10)}`
    await award(db, userId, { reason: 'challenge', refId, points: c.points, detail: c.title })
  }
}

export async function quizSummary(db: Db, userId: string) {
  const attempts = await db.quizAttempt.findMany({
    where: { userId },
    select: { moduleId: true, correct: true, total: true },
  })
  const distinct = (rows: typeof attempts) => new Set(rows.map((a) => a.moduleId)).size
  return {
    quizzesTaken: attempts.length,
    completedModules: distinct(attempts),
    // Attempts, not modules: the badge asks for 5 and there are only 4 modules.
    perfectQuizzes: attempts.filter((a) => a.correct === a.total).length,
  }
}

async function awardBadges(db: Db, userId: string): Promise<Badge[]> {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } })
  // One after the other: a transaction has a single connection.
  const reportCount = await db.issue.count({ where: { reporterId: userId } })
  // Votes received on this person's reports, not votes they gave.
  const voteCount = await db.vote.count({ where: { issue: { reporterId: userId }, userId: { not: userId } } })
  const commentCount = await db.comment.count({ where: { userId } })
  const quizzes = await quizSummary(db, userId)
  const held = await db.userBadge.findMany({ where: { userId }, select: { code: true } })
  const launch = env.PLATFORM_LAUNCH_DATE ? Date.parse(env.PLATFORM_LAUNCH_DATE) : null
  const codes = earnedBadgeCodes({
    reportCount,
    voteCount,
    commentCount,
    isVerified: user.isVerified,
    streak: user.streak,
    earlyAdopter: launch !== null && user.createdAt.getTime() < launch + EARLY_DAYS * DAY_MS,
    ...quizzes,
  })
  const heldCodes = new Set(held.map((b) => b.code))
  const earned = BADGES.filter((b) => codes.includes(b.code) && !heldCodes.has(b.code))
  for (const badge of earned) {
    await db.userBadge.createMany({ data: [{ userId, code: badge.code }], skipDuplicates: true })
    await award(db, userId, { reason: 'badge', refId: badge.code, points: badge.points, detail: badge.name })
  }
  return earned
}

/** Call inside the transaction that stored the report, vote, comment or quiz. */
export async function recordActivity(db: Db, userId: string, now = new Date()): Promise<Badge[]> {
  // Locks the row, so two simultaneous requests cannot both extend the streak.
  await db.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId}::uuid FOR UPDATE`
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } })
  await db.user.update({
    where: { id: userId },
    data: { streak: nextStreak(user.streak, user.lastActivityAt, now), lastActivityAt: now },
  })
  await awardChallenges(db, userId, now)
  return awardBadges(db, userId)
}

export const refreshBadges = awardBadges
export const awardReport = (db: Db, userId: string, issue: { id: string; title: string }) =>
  award(db, userId, { reason: 'report', refId: issue.id, points: ACTION_POINTS.report, detail: issue.title })
export const awardVote = (db: Db, userId: string, issue: { id: string; title: string }) =>
  award(db, userId, { reason: 'vote', refId: issue.id, points: ACTION_POINTS.vote, detail: issue.title })
