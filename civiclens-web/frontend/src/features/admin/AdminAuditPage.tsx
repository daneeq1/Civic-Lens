import { Download, ScrollText } from 'lucide-react'
import { AUDIT_EVENTS, AUDIT_SEVERITIES, formatDateTime, type AuditEntryDto } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { SelectField, TextField } from '@/components/ui/Field'
import { Badge, type Tone } from '@/components/ui/Badge'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Page, Pagination } from '@/components/ui/Layout'
import { useFilters } from '@/hooks/useFilters'
import { useAuditLogs, useExportAudit } from './api'

const SEVERITY: Record<AuditEntryDto['severity'], Tone> = { info: 'neutral', warning: 'warning', critical: 'danger' }
/** "issueStatusChanged" becomes "Issue status changed". */
const words = (event: string) => {
  const text = event.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const COLUMNS: Column<AuditEntryDto>[] = [
  { header: 'Time', className: 'whitespace-nowrap tabular-nums', cell: (a) => formatDateTime(a.createdAt) },
  { header: 'Event', cell: (a) => <Badge tone={SEVERITY[a.severity]}>{words(a.event)}</Badge> },
  { header: 'Person', cell: (a) => a.userName ?? '–' },
  { header: 'Description', isHeading: true, className: 'min-w-64 break-words', cell: (a) => a.description },
  { header: 'IP address', className: 'tabular-nums', cell: (a) => a.ipAddress ?? '–' },
]

export function AdminAuditPage() {
  const filters = useFilters()
  const download = useExportAudit()
  const [event, severity, from, to] = ['event', 'severity', 'from', 'to'].map(filters.get)
  const query = { event, severity, from, to }
  return (
    <Page
      width="wide"
      title="Audit Log"
      subtitle="Sign-ins and important actions, newest first."
      actions={
        <Button variant="outline" size="sm" icon={Download} loading={download.isPending} onClick={() => download.mutate(query)}>
          Export CSV
        </Button>
      }
    >
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField label="Event" value={event} onChange={(e) => filters.update({ event: e.target.value })}>
          <option value="">All events</option>
          {AUDIT_EVENTS.map((e) => (
            <option key={e} value={e}>
              {words(e)}
            </option>
          ))}
        </SelectField>
        <SelectField label="Severity" value={severity} onChange={(e) => filters.update({ severity: e.target.value })}>
          <option value="">All</option>
          {AUDIT_SEVERITIES.map((s) => (
            <option key={s} value={s}>
              {words(s)}
            </option>
          ))}
        </SelectField>
        <TextField label="From" type="date" value={from} onChange={(e) => filters.update({ from: e.target.value })} />
        <TextField label="To" type="date" value={to} onChange={(e) => filters.update({ to: e.target.value })} />
      </div>
      <QueryView query={useAuditLogs({ ...query, page: filters.page, limit: 50 })}>
        {({ items, meta }) =>
          items.length === 0 ? (
            <EmptyState icon={ScrollText} title="No entries" message="Nothing matches these filters." />
          ) : (
            <>
              <DataTable label="Audit log" rows={items} rowKey={(a) => a.id} columns={COLUMNS} />
              <Pagination meta={meta} onPage={(p) => filters.update({ page: String(p) })} />
            </>
          )
        }
      </QueryView>
    </Page>
  )
}
