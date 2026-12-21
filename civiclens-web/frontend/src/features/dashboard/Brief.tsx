import { Link } from 'react-router'
import { ISSUE_STATUSES, STATUS_LABELS, type IssueStats, type IssueStatus } from '@civiclens/shared'
import { STATUS_META } from '@/features/issues/meta'

const countOf = (stats: IssueStats, status: IssueStatus) => (status === 'in_progress' ? stats.inProgress : stats[status])
const LINKS: Record<IssueStatus, string> = {
  submitted: '/issues?scope=all&status=submitted',
  acknowledged: '/issues?scope=all&status=acknowledged',
  in_progress: '/issues?scope=all&status=in_progress',
  resolved: '/issues?scope=all&status=resolved',
}

/** All reports as one bar, divided by how far they have come. Every part opens the matching list. */
function Distribution({ stats }: { stats: IssueStats }) {
  return (
    <>
      <div aria-hidden className="animate-grow mt-6 flex h-3 gap-0.5 overflow-hidden rounded-full">
        {ISSUE_STATUSES.map((s) => countOf(stats, s) > 0 && <span key={s} className={`min-w-1.5 ${STATUS_META[s].fill}`} style={{ flexGrow: countOf(stats, s) }} />)}
      </div>
      <ul className="-mx-2 mt-3 grid grid-cols-2 gap-y-1 sm:grid-cols-4">
        {ISSUE_STATUSES.map((s) => (
          <li key={s}>
            <Link to={LINKS[s]} className="hover:bg-hover block rounded-control px-2 py-2 transition-colors">
              <span className="text-muted flex items-center gap-2 text-caption">
                <span aria-hidden className={`size-2.5 rounded-full ${STATUS_META[s].fill}`} />
                {STATUS_LABELS[s]}
              </span>
              <span className="mt-0.5 block text-section font-semibold tabular-nums">{countOf(stats, s)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

/** The state of all reports as a sentence first, because that is what people ask; the figures follow. */
export function Brief({ stats }: { stats: IssueStats }) {
  if (stats.total === 0) return <p className="text-ink-2 py-4 text-section">Nothing has been reported on CivicLens yet. Your report would be the first.</p>
  const open = stats.total - stats.resolved
  return (
    <>
      <p className="text-title leading-snug font-semibold text-balance">
        <strong className="text-success-ink font-bold tabular-nums">{stats.resolutionRate}%</strong> of all reported issues are resolved.
      </p>
      <p className="text-muted mt-2">
        {stats.total} {stats.total === 1 ? 'issue' : 'issues'} in total, {open === 0 ? 'none of them still open' : `${open} still open`}.
      </p>
      <Distribution stats={stats} />
    </>
  )
}
