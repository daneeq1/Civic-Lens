import type { IssueCategory } from '@civiclens/shared'
import { prisma } from '../../database/prisma'
import type { Range } from './period'

const created = ({ from, to }: Range) => ({ createdAt: { gte: from, lte: to } })

export const countCreated = (r: Range) => prisma.issue.count({ where: created(r) })
export const countResolved = (r: Range) => prisma.issue.count({ where: { resolvedAt: { gte: r.from, lte: r.to } } })

export async function averageDays({ from, to }: Range): Promise<number | null> {
  const [row] = await prisma.$queryRaw<{ days: number | null }[]>`
    SELECT (AVG(EXTRACT(EPOCH FROM ("resolvedAt" - "createdAt")) / 86400))::float8 AS days
    FROM "Issue" WHERE "resolvedAt" BETWEEN ${from} AND ${to}`
  return row?.days ?? null
}

/** People who reported, voted, commented or posted in the forums. */
export async function countActive({ from, to }: Range): Promise<number> {
  const [row] = await prisma.$queryRaw<{ n: number }[]>`
    SELECT COUNT(DISTINCT id)::int AS n FROM (
      SELECT "reporterId" AS id FROM "Issue" WHERE "createdAt" BETWEEN ${from} AND ${to}
      UNION ALL SELECT "userId" FROM "Vote" WHERE "createdAt" BETWEEN ${from} AND ${to}
      UNION ALL SELECT "userId" FROM "Comment" WHERE "createdAt" BETWEEN ${from} AND ${to}
      UNION ALL SELECT "authorId" FROM "Topic" WHERE "createdAt" BETWEEN ${from} AND ${to}
      UNION ALL SELECT "authorId" FROM "Reply" WHERE "createdAt" BETWEEN ${from} AND ${to}
    ) AS activity WHERE id IS NOT NULL`
  return row?.n ?? 0
}

export type Bucket = 'hour' | 'day' | 'month'
/** Includes empty buckets, so charts have no gaps. */
export const timeline = ({ from, to }: Range, bucket: Bucket) =>
  prisma.$queryRaw<{ at: Date; reported: number; resolved: number }[]>`
    WITH buckets AS (
      SELECT generate_series(
        date_trunc(${bucket}, ${from}::timestamptz AT TIME ZONE 'UTC'),
        date_trunc(${bucket}, ${to}::timestamptz AT TIME ZONE 'UTC'),
        ('1 ' || ${bucket})::interval
      ) AS at
    ),
    reported AS (
      SELECT date_trunc(${bucket}, "createdAt" AT TIME ZONE 'UTC') AS at, COUNT(*)::int AS n
      FROM "Issue" WHERE "createdAt" BETWEEN ${from} AND ${to} GROUP BY 1
    ),
    resolved AS (
      SELECT date_trunc(${bucket}, "resolvedAt" AT TIME ZONE 'UTC') AS at, COUNT(*)::int AS n
      FROM "Issue" WHERE "resolvedAt" BETWEEN ${from} AND ${to} GROUP BY 1
    )
    SELECT b.at AT TIME ZONE 'UTC' AS at, COALESCE(p.n, 0) AS reported, COALESCE(s.n, 0) AS resolved
    FROM buckets b LEFT JOIN reported p ON p.at = b.at LEFT JOIN resolved s ON s.at = b.at
    ORDER BY b.at`

export async function byCategory(r: Range): Promise<Partial<Record<IssueCategory, number>>> {
  const rows = await prisma.issue.groupBy({ by: ['category'], where: created(r), _count: { _all: true } })
  return Object.fromEntries(rows.map((x) => [x.category, x._count._all]))
}

/** Reports per category and weekday (1 = Monday). */
export const byWeekday = ({ from, to }: Range) =>
  prisma.$queryRaw<{ category: IssueCategory; weekday: number; n: number }[]>`
    SELECT "category"::text AS category, EXTRACT(ISODOW FROM "createdAt" AT TIME ZONE 'UTC')::int AS weekday,
      COUNT(*)::int AS n
    FROM "Issue" WHERE "createdAt" BETWEEN ${from} AND ${to} GROUP BY 1, 2`

export async function byArea(r: Range, take?: number) {
  const rows = await prisma.issue.groupBy({
    by: ['constituency', 'region'],
    where: created(r),
    _count: { id: true },
    orderBy: [{ _count: { id: 'desc' } }, { constituency: 'asc' }],
    ...(take && { take }),
  })
  return rows.map((x) => ({ area: x.constituency, region: x.region, count: x._count.id }))
}

export const byDepartment = ({ from, to }: Range) =>
  prisma.$queryRaw<{ department: string; total: number; resolved: number; days: number | null; overdue: number }[]>`
    SELECT "department", COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE "status" = 'resolved')::int AS resolved,
      (AVG(EXTRACT(EPOCH FROM ("resolvedAt" - "createdAt")) / 86400))::float8 AS days,
      COUNT(*) FILTER (WHERE "status" <> 'resolved' AND "dueAt" < now())::int AS overdue
    FROM "Issue" WHERE "createdAt" BETWEEN ${from} AND ${to}
    GROUP BY "department" ORDER BY total DESC, "department"`

export const REPORT_LIMIT = 50_000
export const issuesFor = (r: Range) =>
  prisma.issue.findMany({
    where: created(r),
    orderBy: { createdAt: 'desc' },
    take: REPORT_LIMIT,
    include: { _count: { select: { votes: true, comments: true } } },
  })
