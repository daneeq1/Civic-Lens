/** Ported from getIssueStats in lib/core/services/local_database_service.dart. */
export interface IssueStats {
  total: number
  submitted: number
  acknowledged: number
  inProgress: number
  resolved: number
  /** One decimal place, as text, exactly as the original displays it. */
  resolutionRate: string
  categories: Record<string, number>
}

export function resolutionRate(resolved: number, total: number): string {
  return total > 0 ? ((resolved / total) * 100).toFixed(1) : '0.0'
}

export function buildIssueStats(
  byStatus: Record<string, number>,
  categories: Record<string, number>,
): IssueStats {
  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0)
  const resolved = byStatus.resolved ?? 0
  return {
    total,
    submitted: byStatus.submitted ?? 0,
    acknowledged: byStatus.acknowledged ?? 0,
    inProgress: byStatus.in_progress ?? 0,
    resolved,
    resolutionRate: resolutionRate(resolved, total),
    categories,
  }
}
