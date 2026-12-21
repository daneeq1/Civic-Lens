import { useMutation, useQuery } from '@tanstack/react-query'
import { Code, Download, ExternalLink, FileSpreadsheet, SearchX } from 'lucide-react'
import { useState } from 'react'
import { DATA_CATEGORIES, formatDate, type DataSetDto } from '@civiclens/shared'
import { Badge } from '@/components/ui/Badge'
import { Button, ButtonAnchor } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { Facts, Page, Section, Tabs } from '@/components/ui/Layout'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { Modal } from '@/components/ui/Modal'
import { SearchField } from '@/components/ui/SearchField'
import { TrendChart } from '@/features/analytics/TrendChart'
import { useFilters } from '@/hooks/useFilters'
import { api, assetUrl } from '@/services/api'

const CATEGORIES = [{ value: '', label: 'All' }, ...DATA_CATEGORIES.map((c) => ({ value: c.name, label: c.name }))]
const ENDPOINTS = [
  { path: '/api/v1/open-data/issues', text: 'Issues, page by page; filter by category, status, region or constituency' },
  { path: '/api/v1/open-data/issues/download?format=csv', text: 'All issues in one file (csv or json)' },
  { path: '/api/v1/open-data/statistics', text: 'Totals by status and category' },
  { path: '/api/v1/open-data/trends', text: 'Reported and resolved issues per month' },
]

function matches(dataset: DataSetDto, query: string, category: string): boolean {
  const q = query.toLowerCase()
  return (
    (!category || dataset.category === category) &&
    (!q || [dataset.title, dataset.description, ...dataset.tags].some((text) => text.toLowerCase().includes(q)))
  )
}

interface PreviewRow {
  id: string
  title: string
  category: string
  status: string
  region: string
}
function Preview() {
  const query = useQuery({ queryKey: ['open-data', 'preview'], queryFn: () => api.page<PreviewRow>('/open-data/issues', { limit: 5 }) })
  return (
    <QueryView query={query}>
      {({ items, meta }) =>
        items.length === 0 ? (
          <p className="text-muted text-small">This dataset is still empty.</p>
        ) : (
          <div className="border-line overflow-x-auto rounded-control border" tabIndex={0} role="region" aria-label="Preview">
            <table className="w-full min-w-md text-left text-caption">
              <caption className="bg-sunken text-muted px-3 py-2 text-left">
                The newest {items.length} of {meta.total} rows
              </caption>
              <thead>
                <tr>
                  {['Title', 'Category', 'Status', 'Region'].map((h) => (
                    <th key={h} className="px-3 py-2">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.id} className="border-line border-t">
                    <td className="px-3 py-2">{i.title}</td>
                    <td className="px-3">{i.category}</td>
                    <td className="px-3">{i.status}</td>
                    <td className="px-3">{i.region}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }
    </QueryView>
  )
}

function DatasetDetail({ dataset: d, onClose }: { dataset: DataSetDto; onClose: () => void }) {
  const [preview, setPreview] = useState(false)
  const download = useMutation({ mutationFn: (format: string) => api.download('/open-data/issues/download', { format }) })
  const rows: [string, string | null][] = [
    ['Source', d.source],
    ['Format', d.isHosted ? 'CSV, JSON' : d.format],
    ['Downloads', d.isHosted ? String(d.downloadCount) : null],
    ['Region', d.region],
    ['License', d.license],
    ['Last Updated', d.updatedAt ? formatDate(d.updatedAt) : d.isHosted ? null : 'See publisher'],
    ['Tags', d.tags.join(', ')],
  ]
  return (
    <Modal title={d.title} onClose={onClose}>
      <p className="text-muted text-small">{d.description}</p>
      <Facts className="my-4" items={rows} />
      {d.isHosted ? (
        <div className="space-y-4">
          {preview && <Preview />}
          <div className="flex flex-wrap gap-3">
            {!preview && (
              <Button variant="outline" onClick={() => setPreview(true)}>
                Preview
              </Button>
            )}
            {['csv', 'json'].map((format) => (
              <Button key={format} icon={Download} aria-disabled={download.isPending} onClick={() => download.mutate(format)}>
                Download {format.toUpperCase()}
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <p className="text-muted mb-3 text-small">This dataset is published by {d.source}, not by CivicLens.</p>
          <ButtonAnchor icon={ExternalLink} href={d.sourceUrl} target="_blank" rel="noreferrer">
            Open publisher&apos;s website
          </ButtonAnchor>
        </>
      )}
    </Modal>
  )
}

function Datasets({ datasets }: { datasets: DataSetDto[] }) {
  const filters = useFilters()
  const [opened, setOpened] = useState<DataSetDto | null>(null)
  const [q, category] = [filters.get('q'), filters.get('category')]
  const shown = datasets.filter((d) => matches(d, q, category))
  const stats = [
    ['Datasets', datasets.length],
    ['Downloads', datasets.reduce((sum, d) => sum + d.downloadCount, 0)],
    ['API Endpoints', ENDPOINTS.length],
  ]
  return (
    <>
      <dl className="mb-7 flex flex-wrap gap-x-10 gap-y-4">
        {stats.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-muted text-smallall">{label}</dt>
            <dd className="text-figure font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mb-4 flex">
        <SearchField label="Search datasets" placeholder="Search datasets..." value={q} onSearch={(v) => filters.update({ q: v })} />
      </div>
      <Tabs look="chips" label="Category" tabs={CATEGORIES} value={category} onChange={(v) => filters.update({ category: v })} />
      {shown.length === 0 ? (
        <EmptyState icon={SearchX} title="No datasets found" message="Try adjusting your search or filters" />
      ) : (
        <ul className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {shown.map((d) => (
            <li key={d.id} className="card lift relative p-5">
              <div className="flex items-start gap-3">
                <FileSpreadsheet className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
                <div className="min-w-0">
                  <h2 className="text-card font-semibold">
                    <button type="button" onClick={() => setOpened(d)} className="text-left after:absolute after:inset-0 after:rounded-card">
                      {d.title}
                    </button>
                  </h2>
                  <p className="text-muted text-caption">{d.source}</p>
                </div>
              </div>
              <p className="text-muted mt-3 line-clamp-2 text-small">{d.description}</p>
              <p className="mt-3 flex flex-wrap gap-2">
                <Badge tone="info">{d.category}</Badge>
                {d.isHosted ? <Badge tone="success">Download here</Badge> : <Badge>External website</Badge>}
              </p>
            </li>
          ))}
        </ul>
      )}
      {opened && <DatasetDetail dataset={opened} onClose={() => setOpened(null)} />}
    </>
  )
}

const monthLabel = (month: string) =>
  new Intl.DateTimeFormat('en-GB', { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`))

export function OpenDataPage() {
  const datasets = useQuery({ queryKey: ['open-data', 'datasets'], queryFn: () => api.get<DataSetDto[]>('/open-data/datasets') })
  const trends = useQuery({
    queryKey: ['open-data', 'trends'],
    queryFn: () => api.get<{ month: string; reported: number; resolved: number }[]>('/open-data/trends'),
  })
  return (
    <Page title="Open Data Portal" subtitle="Public data about civic issues, free to use">
      <QueryView query={datasets} skeleton={<CardSkeleton />}>{(d) => <Datasets datasets={d} />}</QueryView>
      <Section title="Issues per Month" subtitle="The last twelve months on CivicLens">
        <QueryView query={trends}>
          {(rows) => <TrendChart title="Issues per Month" data={rows.map((r) => ({ ...r, label: monthLabel(r.month) }))} />}
        </QueryView>
      </Section>
      <Section title="API Endpoints" subtitle="No account or key is needed. Data contains no names, photos or descriptions.">
        <ul className="card rows px-4">
          {ENDPOINTS.map(({ path, text }) => (
            <li key={path} className="flex gap-3 py-3.5 text-small">
              <Code className="text-muted mt-0.5 size-4.5 shrink-0" aria-hidden />
              <div className="min-w-0">
                <a href={assetUrl(path)} target="_blank" rel="noreferrer" className="text-primary-ink break-all underline underline-offset-2">
                  {path}
                </a>
                <p className="text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </Page>
  )
}
