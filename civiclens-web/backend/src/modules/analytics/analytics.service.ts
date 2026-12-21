import {
  ISSUE_CATEGORIES, type AnalyticsDto, type AnalyticsPeriod, type DepartmentCode,
} from '@civiclens/shared'
import { iso } from '../../utils/dates'
import * as repo from './analytics.repository'
import { findTrends, recommend } from './insights'
import { change, ranges, round1, type Range } from './period'

const HOTSPOTS = 5
const BUCKETS: Record<AnalyticsPeriod, repo.Bucket> = { today: 'hour', week: 'day', month: 'day', year: 'month' }

async function metrics(current: Range, previous: Range): Promise<AnalyticsDto['metrics']> {
  const measure = async (count: (r: Range) => Promise<number | null>) => {
    const [value, before] = await Promise.all([count(current), count(previous)])
    return { value: value === null ? null : round1(value), change: change(value, before) }
  }
  const [total, resolved, avgResolutionDays, activeUsers] = await Promise.all([
    measure(repo.countCreated),
    measure(repo.countResolved),
    measure(repo.averageDays),
    measure(repo.countActive),
  ])
  return { total, resolved, avgResolutionDays, activeUsers }
}

async function hotspots(current: Range, previous: Range): Promise<AnalyticsDto['hotspots']> {
  const [now, before] = await Promise.all([repo.byArea(current, HOTSPOTS), repo.byArea(previous)])
  const earlier = new Map(before.map((a) => [a.area, a.count]))
  return now.map((a) => {
    const difference = a.count - (earlier.get(a.area) ?? 0)
    return { ...a, trend: difference > 0 ? 'up' : difference < 0 ? 'down' : 'stable' }
  })
}

async function departments(current: Range): Promise<AnalyticsDto['departments']> {
  return (await repo.byDepartment(current)).map((d) => ({
    department: d.department as DepartmentCode,
    total: d.total,
    resolved: d.resolved,
    rate: Math.round((d.resolved / d.total) * 100),
    avgDays: d.days === null ? null : round1(d.days),
    overdue: d.overdue,
  }))
}

export async function analytics(period: AnalyticsPeriod, now = new Date()): Promise<AnalyticsDto> {
  const { current, previous } = ranges(period, now)
  const [figures, series, counts, countsBefore, weekdays, areas, teams] = await Promise.all([
    metrics(current, previous),
    repo.timeline(current, BUCKETS[period]),
    repo.byCategory(current),
    repo.byCategory(previous),
    repo.byWeekday(current),
    hotspots(current, previous),
    departments(current),
  ])
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0)
  return {
    period,
    from: iso(current.from),
    to: iso(current.to),
    metrics: figures,
    timeline: series.map((b) => ({ date: iso(b.at), reported: b.reported, resolved: b.resolved })),
    trends: findTrends(counts, countsBefore, weekdays),
    categories: ISSUE_CATEGORIES.map((category) => {
      const count = counts[category] ?? 0
      return { category, count, percent: total > 0 ? Math.round((count / total) * 100) : 0 }
    }),
    hotspots: areas,
    departments: teams,
    recommendations: recommend(teams, areas),
  }
}
