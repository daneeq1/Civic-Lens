import {
  BADGES, CHALLENGES, EDUCATION_MODULES, levelFor, levelProgress, levelTitle, pointsToNextLevel, quizPoints,
  type ChallengeDto, type EducationModule, type LeaderboardEntryDto, type ModuleDto, type ProgressDto, type QuizResultDto,
} from '@civiclens/shared'
import { prisma, type Db } from '../../database/prisma'
import type { User } from '../../generated/prisma/client'
import { award, challengeProgress, recordActivity } from '../../services/points'
import { iso } from '../../utils/dates'
import { badRequest, notFound } from '../../utils/errors'
import * as repo from './civic.repository'

const LEADERBOARD_SIZE = 20
const PASS_PERCENT = 60

export async function progress(userId: string): Promise<ProgressDto> {
  const [user, held, entries] = await repo.progress(userId)
  const level = levelFor(user.points)
  return {
    points: user.points,
    level,
    levelTitle: levelTitle(level),
    pointsToNextLevel: pointsToNextLevel(user.points),
    levelProgress: levelProgress(user.points),
    streak: user.streak,
    badges: held.flatMap((b) => {
      const badge = BADGES.find((x) => x.code === b.code)
      return badge ? [{ ...badge, earnedAt: iso(b.earnedAt) }] : []
    }),
    recent: entries.map((e) => ({
      id: e.id,
      reason: e.reason,
      detail: e.detail,
      points: e.points,
      createdAt: iso(e.createdAt),
    })),
  }
}

export function challenges(userId: string): Promise<ChallengeDto[]> {
  const now = new Date()
  return Promise.all(
    CHALLENGES.map(async (c) => {
      const { current, end } = await challengeProgress(prisma, userId, c, now)
      return {
        id: c.id,
        title: c.title,
        description: c.description,
        target: c.target,
        points: c.points,
        current,
        expiresAt: iso(end),
        isCompleted: current >= c.target,
      }
    }),
  )
}

const toEntry = (row: repo.LeaderRow, rank: number, userId: string): LeaderboardEntryDto => ({
  rank,
  displayName: row.displayName,
  points: row.points,
  issuesReported: row._count.issues,
  badgeCount: row._count.badges,
  isMe: row.id === userId,
})

/** The best 20, plus the reader's own row when it is further down. */
export async function leaderboard(userId: string): Promise<LeaderboardEntryDto[]> {
  const rows = await repo.leaders(LEADERBOARD_SIZE)
  const entries = rows.map((row, i) => toEntry(row, i + 1, userId))
  if (entries.some((e) => e.isMe)) return entries
  const me = await repo.leader(userId)
  return me.points > 0 ? [...entries, toEntry(me, (await repo.countAhead(me.points)) + 1, userId)] : entries
}

/** Drops the answers: they are only revealed after the quiz was handed in. */
const toModuleDto = (m: EducationModule, bestScore: number | null): ModuleDto => ({
  id: m.id,
  title: m.title,
  description: m.description,
  category: m.category,
  content: m.content,
  points: m.points,
  iconName: m.iconName,
  quiz: m.quiz.map(({ id, question, options }) => ({ id, question, options })),
  bestScore,
})

export async function modules(userId: string): Promise<ModuleDto[]> {
  const best = await repo.bestScores(userId)
  return EDUCATION_MODULES.map((m) => toModuleDto(m, best.get(m.id) ?? null))
}

export async function moduleById(userId: string, id: string): Promise<ModuleDto> {
  const found = (await modules(userId)).find((m) => m.id === id)
  if (!found) throw notFound('Module')
  return found
}

/** A better score later on earns only the difference, so repeating a quiz is not a source of points. */
async function awardImprovement(tx: Db, userId: string, module: EducationModule, points: number): Promise<number> {
  const { _max } = await tx.quizAttempt.aggregate({ where: { userId, moduleId: module.id }, _max: { points: true } })
  const gained = Math.max(0, points - (_max.points ?? 0))
  if (gained > 0) {
    await award(tx, userId, { reason: 'quiz', refId: `${module.id}:${points}`, points: gained, detail: module.title })
  }
  return gained
}

export async function submitQuiz(user: User, moduleId: string, answers: number[]): Promise<QuizResultDto> {
  const module = EDUCATION_MODULES.find((m) => m.id === moduleId)
  if (!module) throw notFound('Module')
  const total = module.quiz.length
  if (answers.length !== total) throw badRequest('Please answer every question')

  const correct = module.quiz.filter((q, i) => q.correctIndex === answers[i]).length
  const points = quizPoints(correct, total)
  const { gained, badges } = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${user.id}::uuid FOR UPDATE`
    const gained = await awardImprovement(tx, user.id, module, points)
    await tx.quizAttempt.create({ data: { userId: user.id, moduleId, correct, total, points } })
    return { gained, badges: await recordActivity(tx, user.id) }
  })
  const percentage = Math.round((correct / total) * 100)
  return {
    correct,
    total,
    percentage,
    passed: percentage >= PASS_PERCENT,
    pointsEarned: gained + badges.reduce((sum, b) => sum + b.points, 0),
    newBadges: badges.map(({ name, points: worth }) => ({ name, points: worth })),
    review: module.quiz.map((q, i) => ({
      question: q.question,
      correctAnswer: q.options[q.correctIndex]!,
      explanation: q.explanation,
      wasCorrect: q.correctIndex === answers[i],
    })),
  }
}
