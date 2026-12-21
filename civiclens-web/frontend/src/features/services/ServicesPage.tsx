import {
  Baby, Building2, CalendarDays, ChevronRight, ClipboardList, FileText, Landmark, Plus, Search, Signpost, Store, Trash2, Waves, type LucideIcon,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { CIVIC_SERVICES, SERVICE_STATUS_LABELS, STATUS_LABELS, timeAgo, type TrackedItemDto } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { TextField } from '@/components/ui/Field'
import { Page, Pagination, Section, Tabs } from '@/components/ui/Layout'
import { useFilters } from '@/hooks/useFilters'
import { errorMessage } from '@/services/api'
import { useRequests, useTrack, useTracked } from './api'
import { NewRequest } from './NewRequest'
import { RequestCard } from './RequestCard'
import { RequestDetail } from './RequestDetail'

const TABS = [
  { value: '', label: 'My Requests' },
  { value: 'track', label: 'Issue Status' },
  { value: 'services', label: 'Services' },
]
const ICONS: Record<string, LucideIcon> = {
  building: Building2, store: Store, baby: Baby, landmark: Landmark, trash: Trash2, signpost: Signpost, waves: Waves, calendar: CalendarDays, file: FileText,
}
type Filters = ReturnType<typeof useFilters>

function MyRequests({ filters }: { filters: Filters }) {
  return (
    <QueryView query={useRequests({ scope: 'mine', page: filters.page })}>
      {({ items, meta }) =>
        items.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No Service Requests" message="You haven't made any service requests yet." />
        ) : (
          <>
            <ul className="space-y-4">
              {items.map((r) => (
                <li key={r.id}>
                  <RequestCard request={r} onOpen={() => filters.update({ request: r.id, page: String(filters.page) })} />
                </li>
              ))}
            </ul>
            <Pagination meta={meta} onPage={(p) => filters.update({ page: String(p) })} />
          </>
        )
      }
    </QueryView>
  )
}

function TrackedRow({ item }: { item: TrackedItemDto }) {
  const status = item.kind === 'issue' ? STATUS_LABELS[item.status] : SERVICE_STATUS_LABELS[item.status]
  return (
    <Link to={item.kind === 'issue' ? `/issues/${item.id}` : `/services?request=${item.id}`} className="hover:bg-hover flex items-center gap-3 px-4 py-3.5 transition-colors focus-visible:-outline-offset-2">
      <span className="min-w-0 flex-1">
        <span className="block truncate text-small font-medium">{item.title}</span>
        <span className="text-muted block text-caption">
          {item.trackingCode} · {timeAgo(item.updatedAt)}
        </span>
      </span>
      <span className="text-primary-ink text-small font-semibold">{status}</span>
      <ChevronRight className="text-muted size-5" aria-hidden />
    </Link>
  )
}

function TrackStatus() {
  const track = useTrack()
  const [code, setCode] = useState('')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (code.trim()) track.mutate(code.trim())
  }
  return (
    <>
      <form onSubmit={submit} role="search" className="card mb-9 space-y-4 p-5">
        <TextField
          label="Enter Issue or Request ID"
          placeholder="ISS-2026-000001 or REQ-2026-000001"
          icon={Search}
          maxLength={40}
          value={code}
          error={track.error ? errorMessage(track.error) : undefined}
          onChange={(e) => setCode(e.target.value)}
        />
        <Button type="submit" loading={track.isPending}>
          Track
        </Button>
      </form>
      {track.data && (
        <Section title="Result">
          <div className="card animate-rise overflow-hidden">
            <TrackedRow item={track.data} />
          </div>
        </Section>
      )}
      <Section title="Recently Tracked">
        <QueryView query={useTracked()}>
          {(items) =>
            items.length === 0 ? (
              <p className="text-muted text-small">Your own issues and requests appear here.</p>
            ) : (
              <ul className="card rows overflow-hidden">
                {items.map((i) => (
                  <li key={i.id}>
                    <TrackedRow item={i} />
                  </li>
                ))}
              </ul>
            )
          }
        </QueryView>
      </Section>
    </>
  )
}

function Services({ onPick }: { onPick: (code: string) => void }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {CIVIC_SERVICES.map((s) => {
        const Icon = ICONS[s.icon] ?? FileText
        return (
          <li key={s.code}>
            <button type="button" onClick={() => onPick(s.code)} className="card lift flex h-full w-full flex-col items-start gap-1 p-4 text-left sm:p-5">
              <Icon className="text-primary mb-2 size-6" strokeWidth={1.75} aria-hidden />
              <span className="text-small font-semibold">{s.name}</span>
              <span className="text-muted text-caption">{s.duration}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function ServicesPage() {
  const filters = useFilters()
  const [creating, setCreating] = useState<string | null>(null)
  const tab = filters.get('tab')
  const opened = filters.get('request')
  return (
    <Page
      title="Service Tracking"
      subtitle="Ask your assembly for a service, and see how far it has come."
      actions={
        <Button size="sm" icon={Plus} onClick={() => setCreating('')}>
          New Request
        </Button>
      }
    >
      <Tabs label="Service Tracking" tabs={TABS} value={tab} onChange={(v) => filters.update({ tab: v })} />
      {tab === 'track' ? <TrackStatus /> : tab === 'services' ? <Services onPick={setCreating} /> : <MyRequests filters={filters} />}
      {creating !== null && (
        <NewRequest
          serviceCode={creating}
          onClose={() => setCreating(null)}
          onCreated={(r) => {
            setCreating(null)
            filters.update({ tab: null, request: r.id })
          }}
        />
      )}
      {opened && <RequestDetail key={opened} id={opened} onClose={() => filters.update({ request: null, page: String(filters.page) })} />}
    </Page>
  )
}
