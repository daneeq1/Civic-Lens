import { prisma } from '../../database/prisma'
import type { Prisma } from '../../generated/prisma/client'

/** Only facts about the issue: nothing that could identify the person who reported it. */
const publicFields = {
  id: true,
  trackingCode: true,
  title: true,
  category: true,
  status: true,
  region: true,
  constituency: true,
  district: true,
  latitude: true,
  longitude: true,
  createdAt: true,
  acknowledgedAt: true,
  resolvedAt: true,
  _count: { select: { votes: true } },
} satisfies Prisma.IssueSelect
export type PublicIssueRow = Prisma.IssueGetPayload<{ select: typeof publicFields }>

const orderBy = [{ createdAt: 'desc' as const }, { id: 'asc' as const }]
export const listIssues = (where: Prisma.IssueWhereInput, page: { skip: number; take: number }) =>
  prisma.$transaction([
    prisma.issue.findMany({ where, select: publicFields, orderBy, ...page }),
    prisma.issue.count({ where }),
  ])

const BATCH = 1000
/** Reads in batches, so a large download does not fill the server's memory. */
export async function* allIssues(): AsyncGenerator<PublicIssueRow[]> {
  let cursor: string | undefined
  for (;;) {
    const rows = await prisma.issue.findMany({
      select: publicFields,
      orderBy,
      take: BATCH,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    })
    if (rows.length > 0) yield rows
    if (rows.length < BATCH) return
    cursor = rows.at(-1)!.id
  }
}

export const lastUpdate = async () =>
  (await prisma.issue.aggregate({ _max: { updatedAt: true } }))._max.updatedAt
export const downloadCounts = () => prisma.datasetDownload.findMany()
export const countDownload = (datasetId: string) =>
  prisma.datasetDownload.upsert({
    where: { datasetId },
    create: { datasetId, count: 1 },
    update: { count: { increment: 1 } },
  })
/** Reports per month, for the last twelve months. */
export const monthly = () =>
  prisma.$queryRaw<{ month: string; reported: number; resolved: number }[]>`
    SELECT to_char(m, 'YYYY-MM') AS month,
      (SELECT COUNT(*)::int FROM "Issue" WHERE date_trunc('month', "createdAt" AT TIME ZONE 'UTC') = m) AS reported,
      (SELECT COUNT(*)::int FROM "Issue" WHERE date_trunc('month', "resolvedAt" AT TIME ZONE 'UTC') = m) AS resolved
    FROM generate_series(
      date_trunc('month', now() AT TIME ZONE 'UTC') - interval '11 months',
      date_trunc('month', now() AT TIME ZONE 'UTC'),
      interval '1 month') AS m
    ORDER BY m`
