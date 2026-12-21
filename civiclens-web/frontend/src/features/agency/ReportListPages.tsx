import { Plus, ShieldCheck } from 'lucide-react'
import { AGENCIES, AGENCY_INFO, AGENCY_REPORT_STATUSES, AGENCY_STATUS_LABELS, type AgencyReportSummaryDto, type PageMeta } from '@civiclens/shared'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { Checkbox, SelectField } from '@/components/ui/Field'
import { Page, Pagination, Tabs } from '@/components/ui/Layout'
import { SearchField } from '@/components/ui/SearchField'
import { ListSkeleton } from '@/components/ui/Skeleton'
import { useFilters } from '@/hooks/useFilters'
import { useUser } from '@/hooks/useSession'
import { useMyReports, useQueue } from './api'
import { ReportCard } from './ReportCard'

const TABS = [{ value: '', label: 'All' }, ...AGENCY_REPORT_STATUSES.map((value) => ({ value, label: AGENCY_STATUS_LABELS[value] }))]

function Results({ items, meta, empty, onPage }: { items: AgencyReportSummaryDto[]; meta: PageMeta; empty: string; onPage: (page: number) => void }) {
  if (items.length === 0) return <EmptyState icon={ShieldCheck} title={empty} />
  return (
    <>
      <ul className="grid gap-3">
        {items.map((r) => (
          <li key={r.id}>
            <ReportCard report={r} />
          </li>
        ))}
      </ul>
      <Pagination meta={meta} onPage={onPage} />
    </>
  )
}

/** Step 10 for reporters: their police and immigration reports. */
export function MyConfidentialReportsPage() {
  const filters = useFilters()
  const status = filters.get('status')
  return (
    <Page
      width="normal"
      title="Confidential Reports"
      subtitle="Your reports to the Ghana Police Service and the Ghana Immigration Service. Only you and the officers handling them can see them."
      actions={
        <ButtonLink to="/report" variant="secondary" icon={Plus}>
          New report
        </ButtonLink>
      }
    >
      <Tabs look="chips" label="Status" tabs={TABS} value={status} onChange={(v) => filters.update({ status: v })} />
      <QueryView query={useMyReports({ status, page: filters.page })} skeleton={<ListSkeleton />}>
        {({ items, meta }) => <Results items={items} meta={meta} empty="No confidential reports yet" onPage={(p) => filters.update({ page: String(p) })} />}
      </QueryView>
    </Page>
  )
}

/** For approved officers (their agency) and administrators (both). Escalated reports come first. */
export function AgencyQueuePage() {
  const user = useUser()
  const filters = useFilters()
  const [status, agency, q, escalated] = [filters.get('status'), filters.get('agency'), filters.get('q'), filters.get('escalated')]
  const query = useQueue({ status, agency, q, escalated: escalated || undefined, page: filters.page })
  return (
    <Page width="wide" title="Agency Reports" subtitle="Confidential reports for your agency. Anonymous reporters stay hidden.">
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <SearchField label="Find by tracking number" placeholder="POL-2026-000001" value={q} onSearch={(v) => filters.update({ q: v })} />
        {user.role === 'admin' && (
          <SelectField label="Agency" value={agency} onChange={(e) => filters.update({ agency: e.target.value })}>
            <option value="">Both agencies</option>
            {AGENCIES.map((a) => (
              <option key={a} value={a}>
                {AGENCY_INFO[a].name}
              </option>
            ))}
          </SelectField>
        )}
        <Checkbox checked={escalated === 'true'} onChange={(e) => filters.update({ escalated: e.target.checked ? 'true' : null })}>
          Escalated only
        </Checkbox>
      </div>
      <Tabs look="chips" label="Status" tabs={TABS} value={status} onChange={(v) => filters.update({ status: v })} />
      <QueryView query={query} skeleton={<ListSkeleton />}>
        {({ items, meta }) => <Results items={items} meta={meta} empty="No reports match" onPage={(p) => filters.update({ page: String(p) })} />}
      </QueryView>
    </Page>
  )
}
