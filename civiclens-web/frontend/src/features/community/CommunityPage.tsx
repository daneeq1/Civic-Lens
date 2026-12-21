import { Clock, MessagesSquare, Plus, TrendingUp } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { Page, Tabs } from '@/components/ui/Layout'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { useIssues, useTrendingIssues } from '@/features/issues/api'
import { IssueCard, IssueGrid } from '@/features/issues/IssueCard'
import { useFilters } from '@/hooks/useFilters'
import { useT } from '@/hooks/useSession'

function Trending() {
  return (
    <QueryView query={useTrendingIssues()} skeleton={<CardSkeleton />}>
      {(issues) =>
        issues.length === 0 ? (
          <EmptyState icon={TrendingUp} title="No Trending Issues" message="Issues with the most community support will appear here." />
        ) : (
          <>
            <div className="mb-4">
              <h2 className="text-section font-semibold">Trending Issues</h2>
              <p className="text-muted text-small">
                {issues.length} {issues.length === 1 ? 'issue needs' : 'issues need'} attention. Your upvote moves an issue up.
              </p>
            </div>
            <ol className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {issues.map((issue, i) => (
                <li key={issue.id}>
                  <IssueCard issue={issue} rank={i + 1} />
                </li>
              ))}
            </ol>
          </>
        )
      }
    </QueryView>
  )
}

function Recent() {
  return (
    <QueryView query={useIssues({ scope: 'all' })} skeleton={<CardSkeleton />}>
      {({ items, meta }) =>
        items.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No Recent Issues"
            message="Be the first to report an issue in your community!"
            action={
              <ButtonLink to="/report/local" icon={Plus}>
                Report Issue
              </ButtonLink>
            }
          />
        ) : (
          <>
            <IssueGrid issues={items} />
            {meta.pages > 1 && (
              <p className="mt-5 text-center">
                <ButtonLink variant="outline" to="/issues?scope=all&page=2">
                  More issues
                </ButtonLink>
              </p>
            )}
          </>
        )
      }
    </QueryView>
  )
}

export function CommunityPage() {
  const t = useT()
  const filters = useFilters()
  const tab = filters.get('tab') || 'trending'
  const tabs = [
    { value: 'trending', label: t('trending'), icon: TrendingUp },
    { value: 'recent', label: t('recent'), icon: Clock },
  ]
  return (
    <Page
      width="wide"
      title={t('community')}
      actions={
        <ButtonLink to="/forums" variant="outline" size="sm" icon={MessagesSquare}>
          Forums
        </ButtonLink>
      }
    >
      <Tabs label="Order" tabs={tabs} value={tab} onChange={(v) => filters.update({ tab: v === 'trending' ? null : v })} />
      {tab === 'recent' ? <Recent /> : <Trending />}
    </Page>
  )
}
