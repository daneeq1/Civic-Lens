import { prisma } from '../../database/prisma'

const leaderFields = {
  id: true,
  displayName: true,
  points: true,
  _count: { select: { badges: true, issues: { where: { isAnonymous: false } } } },
} as const

export const progress = (userId: string) =>
  Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    prisma.userBadge.findMany({ where: { userId }, orderBy: { earnedAt: 'desc' } }),
    prisma.pointEntry.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 10 }),
  ])

export const leaders = (take: number) =>
  prisma.user.findMany({
    where: { status: 'active', points: { gt: 0 } },
    orderBy: [{ points: 'desc' }, { createdAt: 'asc' }, { id: 'asc' }],
    take,
    select: leaderFields,
  })
export const leader = (id: string) => prisma.user.findUniqueOrThrow({ where: { id }, select: leaderFields })
export const countAhead = (points: number) => prisma.user.count({ where: { status: 'active', points: { gt: points } } })
export type LeaderRow = Awaited<ReturnType<typeof leader>>

export async function bestScores(userId: string): Promise<Map<string, number>> {
  const rows = await prisma.quizAttempt.findMany({ where: { userId } })
  return rows.reduce(
    (best, a) => new Map(best).set(a.moduleId, Math.max(best.get(a.moduleId) ?? 0, Math.round((a.correct / a.total) * 100))),
    new Map<string, number>(),
  )
}
