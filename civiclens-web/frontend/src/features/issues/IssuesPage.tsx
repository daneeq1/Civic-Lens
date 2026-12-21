import { ClipboardList, Map, Plus, SlidersHorizontal, X } from 'lucide-react'
import { useState } from 'react'
import {
  CATEGORY_LABELS, ISSUE_CATEGORIES, REGION_NAMES, STATUS_LABELS, canActAsOfficial, shortRegionName, type IssueSort,
} from '@civiclens/shared'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { SelectField } from '@/components/ui/Field'
import { Page, Pagination, Tabs } from '@/components/ui/Layout'
import { SearchField } from '@/components/ui/SearchField'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { useFilters } from '@/hooks/useFilters'
import { useUser } from '@/hooks/useSession'
import { useIssues } from './api'
import { IssueGrid } from './IssueCard'

const STATUS_TABS = [
  { value: '', label: 'All' },
  // The original tab also holds acknowledged issues.
  { value: 'submitted,acknowledged', label: STATUS_LABELS.submitted },
  { value: 'in_progress', label: STATUS_LABELS.in_progress },
  { value: 'resolved', label: STATUS_LABELS.resolved },
]
const EMPTY: Record<string, string> = {
  '': 'No issues reported yet',
  'submitted,acknowledged': 'No submitted issues',
  in_progress: 'No issues in progress',
  resolved: 'No resolved issues',
}
const SORTS: Record<IssueSort, string> = {
  newest: 'Newest first', oldest: 'Oldest first', most_upvoted: 'Most upvoted', most_discussed: 'Most discussed',
}
type Filters = ReturnType<typeof useFilters>

function MoreFilters({ filters }: { filters: Filters }) {
  return (
    <div className="card animate-drop mb-5 grid grid-cols-1 gap-4 p-4 sm:grid-cols-3 sm:p-5">
      <SelectField label="Category" value={filters.get('category')} onChange={(e) => filters.update({ category: e.target.value })}>
        <option value="">All categories</option>
        {ISSUE_CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {CATEGORY_LABELS[c]}
          </option>
        ))}
      </SelectField>
      <SelectField label="Region" value={filters.get('region')} onChange={(e) => filters.update({ region: e.target.value })}>
        <option value="">All regions</option>
        {REGION_NAMES.map((r) => (
          <option key={r} value={r}>
            {shortRegionName(r)}
          </option>
        ))}
      </SelectField>
      <SelectField label="Sort by" value={filters.get('sort') || 'newest'} onChange={(e) => filters.update({ sort: e.target.value })}>
        {Object.entries(SORTS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
    </div>
  )
}

export function IssuesPage() {
  const user = useUser()
  const filters = useFilters()
  const scopes = [
    { value: 'mine', label: 'My Issues' },
    { value: 'all', label: 'All Issues' },
    ...(canActAsOfficial(user) && user.role !== 'admin' ? [{ value: 'assigned', label: 'In My Area' }] : []),
  ]
  const scope = filters.get('scope') || 'mine'
  const status = filters.get('status')
  const [category, region, sort, q] = ['category', 'region', 'sort', 'q'].map(filters.get)
  const used = [category, region, sort].filter(Boolean).length
  const [open, setOpen] = useState(used > 0)
  const issues = useIssues({ scope, status, category, region, sort, q, page: filters.page })
  const filtered = !!(category || region || q)
  return (
    <Page
      width="wide"
      title={scopes.find((s) => s.value === scope)?.label ?? 'Issues'}
      actions={
        <ButtonLink variant="outline" size="sm" icon={Map} to="/map">
          View Map
        </ButtonLink>
      }
    >
      <Tabs label="Which issues" tabs={scopes} value={scope} onChange={(v) => filters.update({ scope: v === 'mine' ? null : v })} />
      <div className="mb-4 flex gap-2.5">
        <SearchField label="Search issues" placeholder="Search title, description or number" value={q ?? ''} onSearch={(v) => filters.update({ q: v })} />
        <Button variant="outline" icon={SlidersHorizontal} aria-expanded={open} onClick={() => setOpen(!open)}>
          Filter{used > 0 && ` (${used})`}
        </Button>
      </div>
      {open && <MoreFilters filters={filters} />}
      <Tabs look="chips" label="Status" tabs={STATUS_TABS} value={status} onChange={(v) => filters.update({ status: v })} />
      <QueryView query={issues} skeleton={<CardSkeleton />}>
        {({ items, meta }) =>
          items.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title={filtered ? 'No issues found' : (EMPTY[status] ?? 'No issues found')}
              message={filtered ? 'Try another search or fewer filters.' : 'Issues will appear here once they are reported.'}
              action={
                <>
                  {filtered && (
                    <Button variant="outline" icon={X} onClick={() => filters.update({ category: null, region: null, q: null })}>
                      Clear filters
                    </Button>
                  )}
                  <ButtonLink to="/report/local" variant="secondary" icon={Plus}>
                    Report Issue
                  </ButtonLink>
                </>
              }
            />
          ) : (
            <>
              <p className="text-muted mb-3 text-small" aria-live="polite">
                {meta.total} {meta.total === 1 ? 'issue' : 'issues'}
              </p>
              <IssueGrid issues={items} />
              <Pagination meta={meta} onPage={(p) => filters.update({ page: String(p) })} />
            </>
          )
        }
      </QueryView>
    </Page>
  )
}
