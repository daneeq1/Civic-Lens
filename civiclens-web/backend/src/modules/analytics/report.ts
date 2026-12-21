import writeExcelFile from 'write-excel-file/node'
import {
  CATEGORY_LABELS, DEPARTMENTS, PRIORITIES, STATUS_LABELS,
  type AnalyticsDto, type AnalyticsPeriod, type DepartmentCode,
} from '@civiclens/shared'
import { safeCell, toCsv, type Cell } from '../../utils/csv'
import { iso, isoOrNull } from '../../utils/dates'
import * as repo from './analytics.repository'
import { analytics } from './analytics.service'
import { ranges } from './period'

interface Sheet {
  name: string
  rows: Cell[][]
}

function summarySheets(a: AnalyticsDto): Sheet[] {
  const { total, resolved, avgResolutionDays, activeUsers } = a.metrics
  return [
    {
      name: 'Summary',
      rows: [
        ['Measure', 'Value', 'Change on previous period (%)'],
        ['Issues reported', total.value, total.change],
        ['Issues resolved', resolved.value, resolved.change],
        ['Average days to resolve', avgResolutionDays.value, avgResolutionDays.change],
        ['Active users', activeUsers.value, activeUsers.change],
      ],
    },
    {
      name: 'Timeline',
      rows: [['From (UTC)', 'Reported', 'Resolved'], ...a.timeline.map((t) => [t.date, t.reported, t.resolved])],
    },
    {
      name: 'Categories',
      rows: [
        ['Category', 'Issues', 'Share (%)'],
        ...a.categories.map((c) => [CATEGORY_LABELS[c.category], c.count, c.percent]),
      ],
    },
    {
      name: 'Departments',
      rows: [
        ['Department', 'Issues', 'Resolved', 'Resolution rate (%)', 'Average days', 'Overdue'],
        ...a.departments.map((d) => [DEPARTMENTS[d.department], d.total, d.resolved, d.rate, d.avgDays, d.overdue]),
      ],
    },
    {
      name: 'Hotspots',
      rows: [['Constituency', 'Region', 'Issues'], ...a.hotspots.map((h) => [h.area, h.region, h.count])],
    },
  ]
}

/** Leaves out who reported an issue: the report may be passed on. */
async function issueSheet(period: AnalyticsPeriod): Promise<Sheet> {
  const rows = await repo.issuesFor(ranges(period).current)
  return {
    name: 'Issues',
    rows: [
      ['Tracking number', 'Title', 'Category', 'Status', 'Priority', 'Department', 'Region', 'Constituency', 'District',
        'Upvotes', 'Comments', 'Reported', 'Due', 'Resolved'],
      ...rows.map((i) => [
        i.trackingCode, i.title, CATEGORY_LABELS[i.category], STATUS_LABELS[i.status], PRIORITIES[i.priority].label,
        DEPARTMENTS[i.department as DepartmentCode], i.region, i.constituency, i.district, i._count.votes,
        i._count.comments, iso(i.createdAt), iso(i.dueAt), isoOrNull(i.resolvedAt),
      ]),
    ],
  }
}

export async function csvReport(period: AnalyticsPeriod, kind: 'summary' | 'issues'): Promise<string> {
  if (kind === 'issues') return toCsv((await issueSheet(period)).rows)
  const sheets = summarySheets(await analytics(period))
  return toCsv(sheets.flatMap((s, i) => [...(i > 0 ? [[]] : []), [s.name], ...s.rows]))
}

const MAX_WIDTH = 50
const header = (value: string) =>
  ({ value, fontWeight: 'bold', textColor: '#FFFFFF', backgroundColor: '#1565C0' }) as const

function toSheet({ name, rows }: Sheet) {
  const [titles = [], ...body] = rows
  return {
    sheet: name,
    stickyRowsCount: 1,
    columns: titles.map((_, i) => ({
      width: Math.min(MAX_WIDTH, Math.max(...rows.map((r) => String(r[i] ?? '').length)) + 2),
    })),
    data: [
      titles.map((t) => header(String(t))),
      ...body.map((r) => r.map((c) => (c === null || c === undefined ? null : safeCell(c)))),
    ],
  }
}

export async function excelReport(period: AnalyticsPeriod): Promise<Buffer> {
  const sheets = [...summarySheets(await analytics(period)), await issueSheet(period)]
  return writeExcelFile(sheets.map(toSheet)).toBuffer()
}
