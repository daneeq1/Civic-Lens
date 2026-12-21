import { CIVIC_ISSUES_DATASET_ID, DATASETS, issueListQuery, type DataSetDto } from '@civiclens/shared'
import type { z } from 'zod'
import { toCsv } from '../../utils/csv'
import { iso, isoOrNull } from '../../utils/dates'
import { pageMeta, paging } from '../../utils/http'
import { listWhere } from '../issues/issues.repository'
import { stats } from '../issues/issues.service'
import * as repo from './openData.repository'

export const publicIssueQuery = issueListQuery.pick({
  page: true, limit: true, category: true, status: true, region: true, constituency: true,
})

/** Other agencies publish the remaining datasets; CivicLens links to them and knows no dates for them. */
export async function datasets(): Promise<DataSetDto[]> {
  const [counts, updatedAt] = await Promise.all([repo.downloadCounts(), repo.lastUpdate()])
  return DATASETS.map((d) => {
    const isHosted = d.id === CIVIC_ISSUES_DATASET_ID
    return {
      ...d,
      isHosted,
      sourceUrl: isHosted ? '/api/v1/open-data/issues' : d.sourceUrl,
      downloadCount: counts.find((c) => c.datasetId === d.id)?.count ?? 0,
      updatedAt: isHosted ? isoOrNull(updatedAt) : null,
    }
  })
}

const toPublic = (i: repo.PublicIssueRow) => ({
  id: i.id,
  trackingCode: i.trackingCode,
  title: i.title,
  category: i.category,
  status: i.status,
  region: i.region,
  constituency: i.constituency,
  district: i.district,
  latitude: i.latitude,
  longitude: i.longitude,
  upvotes: i._count.votes,
  createdAt: iso(i.createdAt),
  acknowledgedAt: isoOrNull(i.acknowledgedAt),
  resolvedAt: isoOrNull(i.resolvedAt),
})

export async function issues(q: z.output<typeof publicIssueQuery>) {
  const [rows, total] = await repo.listIssues(listWhere(q), paging(q))
  return { items: rows.map(toPublic), meta: pageMeta(q, total) }
}

export const statistics = () => stats()
export const trends = repo.monthly
export const countDownload = () => repo.countDownload(CIVIC_ISSUES_DATASET_ID)

const COLUMNS = [
  'id', 'trackingCode', 'title', 'category', 'status', 'region', 'constituency', 'district', 'latitude', 'longitude',
  'upvotes', 'createdAt', 'acknowledgedAt', 'resolvedAt',
] as const

export async function* csvChunks(): AsyncGenerator<string> {
  yield toCsv([[...COLUMNS]])
  for await (const rows of repo.allIssues()) {
    yield toCsv(rows.map(toPublic).map((i) => COLUMNS.map((c) => i[c]))).replace('\uFEFF', '')
  }
}

export async function* jsonChunks(): AsyncGenerator<string> {
  yield '['
  let separator = ''
  for await (const rows of repo.allIssues()) {
    yield separator + rows.map((r) => JSON.stringify(toPublic(r))).join(',\n')
    separator = ',\n'
  }
  yield ']\n'
}
