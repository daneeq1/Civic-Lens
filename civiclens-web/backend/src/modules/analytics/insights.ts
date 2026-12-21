/** Plain rules over the counts. Nothing here is a prediction, and the pages do not claim so. */
import {
  CATEGORY_LABELS, DEPARTMENTS, ISSUE_CATEGORIES, type AnalyticsDto, type IssueCategory,
} from '@civiclens/shared'
import { change } from './period'

type Counts = Partial<Record<IssueCategory, number>>
type Trend = AnalyticsDto['trends'][number]
type Recommendation = AnalyticsDto['recommendations'][number]

const MIN_ISSUES = 3
const NOTABLE_CHANGE = 20
const STRONG_CHANGE = 50
const MIN_PATTERN = 5
const PATTERN_SHARE = 0.4
const LOW_RATE = 50
const WEEKDAYS = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays']

function movement(category: IssueCategory, now: number, before: number): Trend[] {
  const percent = change(now, before)
  if (percent === null || Math.max(now, before) < MIN_ISSUES || Math.abs(percent) < NOTABLE_CHANGE) return []
  const label = CATEGORY_LABELS[category]
  const up = percent > 0
  return [
    {
      title: `${label} reports ${up ? 'rising' : 'falling'}`,
      description: `${now} reports, ${Math.abs(percent)}% ${up ? 'more' : 'fewer'} than in the previous period (${before})`,
      direction: up ? 'up' : 'down',
      severity: up ? (percent >= STRONG_CHANGE ? 'High' : 'Medium') : 'Positive',
      category,
    },
  ]
}

export function findTrends(
  current: Counts,
  previous: Counts,
  weekdays: { category: IssueCategory; weekday: number; n: number }[],
): Trend[] {
  const patterns = weekdays.flatMap(({ category, weekday, n }): Trend[] => {
    const total = current[category] ?? 0
    if (total < MIN_PATTERN || n / total < PATTERN_SHARE) return []
    const day = WEEKDAYS[weekday - 1]!
    return [
      {
        title: `${CATEGORY_LABELS[category]} reports peak on ${day}`,
        description: `${n} of ${total} reports came in on ${day}`,
        direction: 'pattern',
        severity: 'Medium',
        category,
      },
    ]
  })
  return [...ISSUE_CATEGORIES.flatMap((c) => movement(c, current[c] ?? 0, previous[c] ?? 0)), ...patterns]
}

export function recommend(
  departments: AnalyticsDto['departments'],
  hotspots: AnalyticsDto['hotspots'],
): Recommendation[] {
  const overdue = departments
    .filter((d) => d.overdue > 0)
    .map((d): Recommendation => ({
      title: `Clear overdue issues in ${DEPARTMENTS[d.department]}`,
      impact: `${d.overdue} open issue${d.overdue === 1 ? ' is' : 's are'} past the target response time`,
      priority: 'High',
    }))
  const slow = departments
    .filter((d) => d.total >= MIN_PATTERN && d.rate < LOW_RATE)
    .map((d): Recommendation => ({
      title: `Review the workload of ${DEPARTMENTS[d.department]}`,
      impact: `${d.resolved} of ${d.total} reported issues are resolved (${d.rate}%)`,
      priority: 'Medium',
    }))
  const areas = hotspots
    .filter((h) => h.trend === 'up' && h.count >= MIN_ISSUES)
    .map((h): Recommendation => ({
      title: `Look into ${h.area}`,
      impact: `${h.count} reports, more than in the previous period`,
      priority: 'Medium',
    }))
  return [...overdue, ...slow, ...areas]
}
