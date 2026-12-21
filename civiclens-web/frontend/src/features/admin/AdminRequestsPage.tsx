import { ClipboardList } from 'lucide-react'
import { SERVICE_STATUSES, SERVICE_STATUS_LABELS } from '@civiclens/shared'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { Page, Pagination, Tabs } from '@/components/ui/Layout'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { useRequests } from '@/features/services/api'
import { RequestCard } from '@/features/services/RequestCard'
import { RequestDetail } from '@/features/services/RequestDetail'
import { useFilters } from '@/hooks/useFilters'

const TABS = [{ value: '', label: 'All' }, ...SERVICE_STATUSES.map((value) => ({ value, label: SERVICE_STATUS_LABELS[value] }))]

export function AdminRequestsPage() {
  const filters = useFilters()
  const status = filters.get('status')
  const opened = filters.get('request')
  const page = String(filters.page)
  return (
    <Page width="wide" title="Service Requests" subtitle="Open a request to move it on and to write to the applicant.">
      <Tabs look="chips" label="Status" tabs={TABS} value={status} onChange={(v) => filters.update({ status: v })} />
      <QueryView query={useRequests({ scope: 'all', status, page: filters.page })} skeleton={<CardSkeleton />}>
        {({ items, meta }) =>
          items.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No service requests" />
          ) : (
            <>
              <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {items.map((r) => (
                  <li key={r.id}>
                    <RequestCard request={r} showName onOpen={() => filters.update({ request: r.id, page })} />
                  </li>
                ))}
              </ul>
              <Pagination meta={meta} onPage={(p) => filters.update({ page: String(p) })} />
            </>
          )
        }
      </QueryView>
      {opened && <RequestDetail key={opened} staff id={opened} onClose={() => filters.update({ request: null, page })} />}
    </Page>
  )
}
