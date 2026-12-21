import { List } from 'lucide-react'
import { MapContainer, Marker, Popup } from 'react-leaflet'
import { Link } from 'react-router'
import { CATEGORY_LABELS, GHANA_MAP, ISSUE_STATUSES, STATUS_LABELS } from '@civiclens/shared'
import { ButtonLink } from '@/components/ui/Button'
import { ErrorDisplay } from '@/components/ui/Feedback'
import { Page } from '@/components/ui/Layout'
import { useFilters } from '@/hooks/useFilters'
import { useMapIssues } from './api'
import { CategoryChips } from './CategoryChips'
import { pin, Tiles } from './mapTiles'
import { STATUS_META } from './meta'

const ICONS = Object.fromEntries(ISSUE_STATUSES.map((s) => [s, pin(STATUS_META[s].marker)]))
const { center, zoom, minZoom, maxZoom } = GHANA_MAP

export function MapPage() {
  const filters = useFilters()
  const category = filters.get('category')
  const status = filters.get('status')
  const issues = useMapIssues({ category, status })
  return (
    <Page
      width="wide"
      title="Issue Map"
      actions={
        <ButtonLink to="/issues?scope=all" variant="outline" size="sm" icon={List}>
          View as list
        </ButtonLink>
      }
    >
      <CategoryChips value={category} onChange={(v) => filters.update({ category: v })} />
      <div role="group" aria-label="Status" className="mb-4 flex flex-wrap gap-2">
        {ISSUE_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={status === s}
            onClick={() => filters.update({ status: status === s ? null : s })}
            className="border-line bg-surface text-ink-2 hover:border-control aria-pressed:bg-inverse aria-pressed:text-on-inverse flex min-h-9 items-center gap-2 rounded-full border px-3.5 text-small font-medium transition-colors aria-pressed:border-transparent"
          >
            <span aria-hidden className="size-3 rounded-full ring-1 ring-black/30" style={{ background: STATUS_META[s].marker }} />
            {STATUS_LABELS[s]}
          </button>
        ))}
      </div>
      {issues.isError && !issues.data ? (
        <ErrorDisplay error={issues.error} retry={() => void issues.refetch()} />
      ) : (
        <div className="card overflow-hidden" role="region" aria-label="Map of reported issues">
          <MapContainer center={center} zoom={zoom} minZoom={minZoom} maxZoom={maxZoom} className="h-[62dvh] min-h-96">
            <Tiles />
            {issues.data?.map((i) => (
              <Marker key={i.id} position={[i.latitude, i.longitude]} icon={ICONS[i.status]!} title={i.title}>
                <Popup>
                  <span className="block font-semibold">{i.title}</span>
                  <span className="block">
                    {CATEGORY_LABELS[i.category]} · {STATUS_LABELS[i.status]}
                  </span>
                  <Link to={`/issues/${i.id}`} className="inline-block py-2 font-semibold">
                    View details
                  </Link>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}
      <p className="text-muted mt-3 text-small" aria-live="polite">
        {issues.data && `${issues.data.length} ${issues.data.length === 1 ? 'issue' : 'issues'} on the map`}
      </p>
    </Page>
  )
}
