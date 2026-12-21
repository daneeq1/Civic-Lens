import { ArrowRight, CirclePlus, Inbox, Map, Plus, TrendingUp, X, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { Page, Pagination, Section } from '@/components/ui/Layout'
import { CardSkeleton, DetailSkeleton, ListSkeleton } from '@/components/ui/Skeleton'
import { useIssues, useIssueStats } from '@/features/issues/api'
import { CategoryChips } from '@/features/issues/CategoryChips'
import { IssueGrid, IssueRow } from '@/features/issues/IssueCard'
import { useFilters } from '@/hooks/useFilters'
import { useUser } from '@/hooks/useSession'
import { Brief } from './Brief'
import { OfficialBanner } from './OfficialBanner'

const ACTIONS: { to: string; label: string; text: string; icon: LucideIcon }[] = [
  { to: '/map', label: 'View Map', text: 'See what is reported near you', icon: Map },
  { to: '/community', label: 'Trending', text: 'Issues with the most support', icon: TrendingUp },
]

/** One thing to do, and two places to look around. */
function QuickActions() {
  return (
    <nav aria-label="Quick actions" className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:grid-rows-[1.5fr_1fr_1fr]">
      <Link to="/report" className="lift bg-secondary text-on-secondary hover:bg-secondary-hover col-span-2 flex items-center gap-4 rounded-card p-5 lg:col-span-1">
        <CirclePlus className="size-8 shrink-0" strokeWidth={1.75} aria-hidden />
        <span>
          <span className="block text-section font-semibold">Submit Report</span>
          <span className="block text-small opacity-90">A local issue, or a confidential report to the police or immigration</span>
        </span>
      </Link>
      {ACTIONS.map(({ to, label, text, icon: Icon }) => (
        <Link key={to} to={to} className="card lift flex flex-col gap-2 p-4 lg:flex-row lg:items-center lg:gap-3.5">
          <Icon className="text-primary size-5 shrink-0" aria-hidden />
          <span>
            <span className="block text-small font-semibold">{label}</span>
            <span className="text-muted block text-caption">{text}</span>
          </span>
        </Link>
      ))}
    </nav>
  )
}

const MINE_SHOWN = 4
function MyReports() {
  return (
    <Section
      title="Your reports"
      action={
        <Link to="/issues" className="text-primary-ink rounded-sm text-small font-semibold underline-offset-4 hover:underline">
          See all
        </Link>
      }
    >
      <QueryView query={useIssues({ scope: 'mine', limit: MINE_SHOWN })} skeleton={<ListSkeleton rows={3} />}>
        {({ items }) =>
          items.length === 0 ? (
            <div className="card p-5">
              <p className="text-muted text-small">You have not reported anything yet. Your reports and their progress will appear here.</p>
              <Link to="/report" className="text-primary-ink mt-3 inline-flex items-center gap-1.5 rounded-sm text-small font-semibold">
                Write your first report <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          ) : (
            <ul className="card rows overflow-hidden">
              {items.map((issue) => (
                <li key={issue.id}>
                  <IssueRow issue={issue} />
                </li>
              ))}
            </ul>
          )
        }
      </QueryView>
    </Section>
  )
}

function RecentIssues({ district }: { district: string | undefined }) {
  const filters = useFilters()
  const category = filters.get('category')
  const issues = useIssues({ category, district, page: filters.page, limit: 10 })
  return (
    <Section
      title="Recent Issues"
      {...(district && { subtitle: district })}
      action={
        category && (
          <Button variant="ghost" size="sm" icon={X} onClick={() => filters.update({ category: null })}>
            Clear filters
          </Button>
        )
      }
    >
      <CategoryChips value={category} onChange={(v) => filters.update({ category: v })} />
      <QueryView query={issues} skeleton={<CardSkeleton columns="" cards={3} />}>
        {({ items, meta }) =>
          items.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No Issues Found"
              message="Be the first to report an issue in your community!"
              action={
                <ButtonLink to="/report/local" variant="secondary" icon={Plus}>
                  Report Issue
                </ButtonLink>
              }
            />
          ) : (
            <>
              <IssueGrid issues={items} />
              <Pagination meta={meta} onPage={(p) => filters.update({ page: String(p) })} />
            </>
          )
        }
      </QueryView>
    </Section>
  )
}

export function DashboardPage() {
  const user = useUser()
  const stats = useIssueStats()
  // Assembly officials start with the issues of their own district.
  const district = user.role === 'local_assembly' ? (user.district ?? undefined) : undefined
  return (
    <Page width="wide" title={`Good day, ${user.displayName.split(' ')[0] ?? user.displayName}`} subtitle="Make your community better">
      <OfficialBanner user={user} />
      <div className="mb-9 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <section aria-label="All reports on CivicLens" className="card flex flex-col justify-center p-5 sm:p-7">
          <QueryView query={stats} skeleton={<DetailSkeleton />}>
            {(data) => <Brief stats={data} />}
          </QueryView>
        </section>
        <QuickActions />
      </div>
      <div className="grid grid-cols-1 gap-x-8 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <RecentIssues district={district} />
        <div className="max-xl:row-start-1">
          <MyReports />
        </div>
      </div>
    </Page>
  )
}
