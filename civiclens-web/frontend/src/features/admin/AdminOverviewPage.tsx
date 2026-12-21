import { ArrowRight, ClipboardList, IdCard, TriangleAlert, UserCheck, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { CATEGORY_LABELS, ISSUE_CATEGORIES, type AdminOverviewDto } from '@civiclens/shared'
import { QueryView } from '@/components/ui/Feedback'
import { Page, Section } from '@/components/ui/Layout'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { Bars } from '@/features/analytics/Bars'
import { useOverview } from './api'

function Todo({ icon: Icon, label, count, to }: { icon: LucideIcon; label: string; count: number; to: string }) {
  return (
    <li>
      <Link to={to} className="hover:bg-hover group flex min-h-15 items-center gap-4 px-5 py-3 transition-colors focus-visible:-outline-offset-2">
        <Icon className={`size-5 shrink-0 ${count ? 'text-warning' : 'text-muted'}`} aria-hidden />
        <span className={`flex-1 ${count ? 'font-medium' : 'text-muted'}`}>{label}</span>
        <span className={`text-section tabular-nums ${count ? 'font-bold' : 'text-muted'}`}>{count}</span>
        <ArrowRight className="text-muted size-4.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </li>
  )
}

function Figures({ data: d }: { data: AdminOverviewDto }) {
  const totals = [
    ['Users', d.users],
    ['Total Issues', d.stats.total],
    ['Resolved', d.stats.resolved],
    ['Resolution rate', `${d.stats.resolutionRate}%`],
  ]
  return (
    <>
      <Section title="Open Work" subtitle="What is waiting for somebody.">
        <ul className="card rows overflow-hidden">
          <Todo icon={UserCheck} label="Officials waiting for approval" count={d.pendingOfficials} to="/admin/users?pending=true" />
          <Todo icon={IdCard} label="Identity checks to review" count={d.pendingVerifications} to="/admin/verifications" />
          <Todo icon={ClipboardList} label="Open service requests" count={d.openRequests} to="/admin/requests" />
          <Todo icon={TriangleAlert} label="Issues past their response time" count={d.overdueIssues} to="/issues?scope=all&status=submitted,acknowledged&sort=oldest" />
        </ul>
      </Section>
      <dl className="mb-9 flex flex-wrap gap-x-12 gap-y-5">
        {totals.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-muted text-small">{label}</dt>
            <dd className="text-figure font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-2">
        <Section title="Issues by Status">
          <div className="card p-5">
            <Bars
              items={(['submitted', 'acknowledged', 'inProgress', 'resolved'] as const).map((key) => ({
                key,
                label: { submitted: 'Submitted', acknowledged: 'Acknowledged', inProgress: 'In Progress', resolved: 'Resolved' }[key],
                value: d.stats[key],
                text: String(d.stats[key]),
              }))}
            />
          </div>
        </Section>
        <Section title="Issues by Category">
          <div className="card p-5">
            <Bars items={ISSUE_CATEGORIES.map((c) => ({ key: c, label: CATEGORY_LABELS[c], value: d.stats.categories[c] ?? 0, text: String(d.stats.categories[c] ?? 0) }))} />
          </div>
        </Section>
      </div>
    </>
  )
}

export const AdminOverviewPage = () => (
  <Page width="wide" title="Administration" subtitle="The work that is waiting, and the state of CivicLens.">
    <QueryView query={useOverview()} skeleton={<CardSkeleton />}>
      {(data) => <Figures data={data} />}
    </QueryView>
  </Page>
)
