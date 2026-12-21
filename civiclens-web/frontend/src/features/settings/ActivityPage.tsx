import { History } from 'lucide-react'
import { formatDateTime } from '@civiclens/shared'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { Pagination } from '@/components/ui/Layout'
import { useActivity } from '@/features/profile/api'
import { describeDevice } from '@/features/profile/device'
import { useFilters } from '@/hooks/useFilters'
import { SettingsPage } from './SettingsLayout'

export function ActivityPage() {
  const filters = useFilters()
  return (
    <SettingsPage title="Activity Log" subtitle="What was done with your account, when, and from where.">
      <QueryView query={useActivity(filters.page)}>
        {({ items, meta }) =>
          items.length === 0 ? (
            <EmptyState icon={History} title="No activity yet" />
          ) : (
            <>
              <ul className="card rows px-5">
                {items.map((a) => (
                  <li key={a.id} className="py-3.5">
                    <p className="text-small font-medium break-words">{a.description}</p>
                    <p className="text-muted mt-0.5 text-caption">{[formatDateTime(a.createdAt), a.userAgent && describeDevice(a.userAgent), a.ipAddress].filter(Boolean).join(' · ')}</p>
                  </li>
                ))}
              </ul>
              <Pagination meta={meta} onPage={(p) => filters.update({ page: String(p) })} />
            </>
          )
        }
      </QueryView>
    </SettingsPage>
  )
}
