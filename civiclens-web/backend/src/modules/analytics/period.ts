import type { AnalyticsPeriod } from '@civiclens/shared'
import { DAY_MS } from '../../utils/dates'

export interface Range {
  from: Date
  to: Date
}

function startOf(period: AnalyticsPeriod, now: Date): Date {
  const [y, m, d] = [now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()]
  switch (period) {
    case 'today':
      return new Date(Date.UTC(y, m, d))
    case 'week':
      return new Date(Date.UTC(y, m, d - ((now.getUTCDay() + 6) % 7)))
    case 'month':
      return new Date(Date.UTC(y, m, 1))
    case 'year':
      return new Date(Date.UTC(y, 0, 1))
  }
}

/**
 * The period so far, and the same stretch of the period before it: the first ten
 * days of March are compared with the first ten days of February. Ghana uses UTC.
 */
export function ranges(period: AnalyticsPeriod, now = new Date()): { current: Range; previous: Range } {
  const from = startOf(period, now)
  const previousFrom = startOf(period, new Date(from.getTime() - DAY_MS / 2))
  const previousTo = new Date(Math.min(previousFrom.getTime() + (now.getTime() - from.getTime()), from.getTime()))
  return { current: { from, to: now }, previous: { from: previousFrom, to: previousTo } }
}

/** Whole percent, or null when there is nothing to compare with. */
export function change(current: number | null, previous: number | null): number | null {
  if (current === null || !previous) return null
  return Math.round(((current - previous) / previous) * 100)
}

export const round1 = (n: number) => Math.round(n * 10) / 10
