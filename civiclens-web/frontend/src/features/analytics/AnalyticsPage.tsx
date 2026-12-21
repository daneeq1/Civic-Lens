import { useMutation, useQuery } from '@tanstack/react-query'
import { ArrowDownRight, ArrowUpRight, ChartLine, CircleCheck, Download, Flag, Lightbulb, Minus, Printer, Timer, Users, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { ANALYTICS_PERIODS, CATEGORY_LABELS, DEPARTMENTS, PERIOD_LABELS, formatDate, type AnalyticsDto, type MetricDto } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { Badge, type Tone } from '@/components/ui/Badge'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Page, Section, Tabs } from '@/components/ui/Layout'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { Modal } from '@/components/ui/Modal'
import { CATEGORY_META } from '@/features/issues/meta'
import { useFilters } from '@/hooks/useFilters'
import { api } from '@/services/api'
import { Bars } from './Bars'
import { TrendChart } from './TrendChart'

const PERIODS = ANALYTICS_PERIODS.map((value) => ({ value, label: PERIOD_LABELS[value] }))
const days = (n: number) => `${n.toFixed(1)} days`

function Metric({ icon: Icon, label, metric, format = String, lowerIsBetter = false }: { icon: LucideIcon; label: string; metric: MetricDto; format?: (n: number) => string; lowerIsBetter?: boolean }) {
  const { value, change } = metric
  const Arrow = !change ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight
  const good = !change ? null : change > 0 !== lowerIsBetter
  return (
    <div className="card p-5">
      <dt className="text-muted flex items-center gap-2 text-small">
        <Icon className="size-4.5" aria-hidden />
        {label}
      </dt>
      <dd className="mt-2">
        <span className="block text-figure font-bold tabular-nums">{value === null ? '–' : format(value)}</span>
        <span className={`flex items-center gap-1 text-caption ${good === null ? 'text-muted' : good ? 'text-success-ink' : 'text-danger-ink'}`}>
          <Arrow className="size-4" aria-hidden />
          {change === null ? 'No earlier data to compare' : `${change > 0 ? '+' : ''}${change}% on the previous period`}
        </span>
      </dd>
    </div>
  )
}

const DEPARTMENT_COLUMNS: Column<AnalyticsDto['departments'][number]>[] = [
  { header: 'Department', isHeading: true, cell: (d) => <span className="font-medium">{DEPARTMENTS[d.department]}</span> },
  { header: 'Issues', numeric: true, cell: (d) => d.total },
  { header: 'Resolved', numeric: true, cell: (d) => d.resolved },
  { header: 'Rate', numeric: true, cell: (d) => `${d.rate}%` },
  { header: 'Avg. days', numeric: true, cell: (d) => (d.avgDays === null ? '–' : d.avgDays.toFixed(1)) },
  { header: 'Overdue', numeric: true, cell: (d) => <span className={d.overdue ? 'text-danger-ink font-semibold' : ''}>{d.overdue}</span> },
]

const SEVERITY: Record<'High' | 'Medium' | 'Positive', Tone> = { High: 'danger', Medium: 'warning', Positive: 'success' }
/** Hours for one day, months for a year, days otherwise. The server groups in UTC, which is Ghana's time. */
function bucketLabel(iso: string, period: string): string {
  const options: Intl.DateTimeFormatOptions =
    period === 'today' ? { hour: '2-digit', minute: '2-digit' } : period === 'year' ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' }
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(new Date(iso))
}

function Figures({ data: d }: { data: AnalyticsDto }) {
  return (
    <>
      <p className="text-muted mb-4 text-small">
        {formatDate(d.from)} – {formatDate(d.to)}
      </p>
      <dl className="mb-9 grid grid-cols-1 gap-4 min-[440px]:grid-cols-2 lg:grid-cols-4">
        <Metric icon={Flag} label="Total Issues" metric={d.metrics.total} lowerIsBetter />
        <Metric icon={CircleCheck} label="Resolved" metric={d.metrics.resolved} />
        <Metric icon={Timer} label="Avg. Resolution" metric={d.metrics.avgResolutionDays} format={days} lowerIsBetter />
        <Metric icon={Users} label="Active Users" metric={d.metrics.activeUsers} />
      </dl>
      <Section title="Issue Trends">
        <TrendChart title="Issue Trends" data={d.timeline.map((t) => ({ ...t, label: bucketLabel(t.date, d.period) }))} />
        {d.trends.length > 0 && (
          <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {d.trends.map((t) => (
              <li key={t.title} className="card flex items-start justify-between gap-3 p-5 text-small">
                <div>
                  <p className="font-semibold">{t.title}</p>
                  <p className="text-muted">{t.description}</p>
                </div>
                <Badge tone={SEVERITY[t.severity]}>{t.severity}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-2">
        <Section title="Category Breakdown" subtitle="Issues by type">
          <div className="card p-5">
            <Bars
              items={d.categories.map((c) => {
                const { icon: Icon } = CATEGORY_META[c.category]
                return {
                  key: c.category,
                  value: c.count,
                  text: `${c.count} (${c.percent}%)`,
                  label: (
                    <>
                      <Icon className="text-muted size-4" aria-hidden /> {CATEGORY_LABELS[c.category]}
                    </>
                  ),
                }
              })}
            />
          </div>
        </Section>
        <Section title="Geographic Hotspots" subtitle="High activity areas">
          <div className="card p-5">
            {d.hotspots.length === 0 && <p className="text-muted text-small">No hotspots in this period.</p>}
            <Bars
              items={d.hotspots.map((h) => {
                const Arrow = { up: ArrowUpRight, down: ArrowDownRight, stable: Minus }[h.trend]
                return {
                  key: `${h.region}/${h.area}`,
                  value: h.count,
                  text: `${h.count} issues`,
                  label: (
                    <>
                      <Arrow className="text-muted size-4 shrink-0" role="img" aria-label={{ up: 'rising', down: 'falling', stable: 'stable' }[h.trend]} />
                      <span className="truncate">
                        {h.area}, {h.region}
                      </span>
                    </>
                  ),
                }
              })}
            />
          </div>
        </Section>
      </div>
      <Section title="Resolution Performance" subtitle="Department efficiency">
        <DataTable label="Resolution Performance" rows={d.departments} rowKey={(d) => d.department} columns={DEPARTMENT_COLUMNS} />
      </Section>
      {d.recommendations.length > 0 && (
        <Section title="Recommendations" subtitle="Suggested actions, calculated from the figures above">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {d.recommendations.map((r) => (
              <li key={r.title} className="card flex gap-3 p-5 text-small">
                <Lightbulb className="text-accent-ink size-5 shrink-0" aria-hidden />
                <div className="flex-1">
                  <p className="font-semibold">{r.title}</p>
                  <p className="text-muted">{r.impact}</p>
                </div>
                <Badge tone={SEVERITY[r.priority]}>{r.priority}</Badge>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  )
}

const EXPORTS: { label: string; query: Record<string, string> }[] = [
  { label: 'Excel workbook (all figures and issues)', query: { format: 'xlsx' } },
  { label: 'CSV: summary figures', query: { format: 'csv', report: 'summary' } },
  { label: 'CSV: list of issues', query: { format: 'csv', report: 'issues' } },
]

function ExportReport({ period, onClose }: { period: string; onClose: () => void }) {
  const download = useMutation({
    mutationFn: (query: Record<string, string>) => api.download('/analytics/export', { period, ...query }),
    onSuccess: onClose,
  })
  return (
    <Modal title="Export Report" onClose={onClose}>
      <div className="grid gap-3">
        {EXPORTS.map(({ label, query }) => (
          <Button key={label} variant="outline" icon={Download} aria-disabled={download.isPending} onClick={() => download.mutate(query)}>
            {label}
          </Button>
        ))}
        <Button
          variant="outline"
          icon={Printer}
          onClick={() => {
            onClose()
            // Once the dialog is gone.
            setTimeout(() => window.print(), 100)
          }}
        >
          Print or save as PDF
        </Button>
      </div>
    </Modal>
  )
}

export function AnalyticsPage() {
  const filters = useFilters()
  const [exporting, setExporting] = useState(false)
  const period = filters.get('period') || 'month'
  const query = useQuery({ queryKey: ['analytics', period], queryFn: () => api.get<AnalyticsDto>('/analytics', { period }) })
  return (
    <Page
      width="wide"
      title="Analytics Dashboard"
      subtitle={PERIODS.find((p) => p.value === period)?.label ?? ''}
      actions={
        <Button variant="outline" size="sm" icon={Download} onClick={() => setExporting(true)}>
          Export Report
        </Button>
      }
    >
      <Tabs label="Period" tabs={PERIODS} value={period} onChange={(v) => filters.update({ period: v })} />
      <QueryView query={query} skeleton={<CardSkeleton />}>
        {(data) =>
          data.metrics.total.value === 0 && data.metrics.resolved.value === 0 ? (
            <EmptyState icon={ChartLine} title="No issues in this period" message="Choose a longer period to see figures." />
          ) : (
            <Figures data={data} />
          )
        }
      </QueryView>
      {exporting && <ExportReport period={period} onClose={() => setExporting(false)} />}
    </Page>
  )
}
