import { ChevronRight, Megaphone, Paperclip } from 'lucide-react'
import { Link } from 'react-router'
import { AGENCY_INFO, AGENCY_STATUS_LABELS, type AgencyReportSummaryDto } from '@civiclens/shared'
import { Badge } from '@/components/ui/Badge'
import { AGENCY_STATUS_META, dateTime } from './meta'

export function ReportCard({ report }: { report: AgencyReportSummaryDto }) {
  const meta = AGENCY_STATUS_META[report.status]
  return (
    <Link to={`/confidential-reports/${report.id}`} className="card lift group flex items-center gap-4 p-4">
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-small font-bold tabular-nums">{report.trackingCode}</span>
          <Badge tone={meta.tone} icon={meta.icon}>
            {AGENCY_STATUS_LABELS[report.status]}
          </Badge>
          {report.escalatedAt && (
            <Badge tone="warning" icon={Megaphone}>
              Escalated
            </Badge>
          )}
        </span>
        <span className="mt-1 block font-semibold">{report.categoryLabel}</span>
        <span className="text-muted mt-0.5 flex flex-wrap items-center gap-x-3 text-caption">
          <span>{AGENCY_INFO[report.agency].shortName}</span>
          {report.placeName && <span>{report.placeName}</span>}
          <span>Received {dateTime(report.createdAt)}</span>
          {report.evidenceCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Paperclip className="size-3.5" aria-hidden />
              {report.evidenceCount} file{report.evidenceCount === 1 ? '' : 's'}
            </span>
          )}
        </span>
      </span>
      <ChevronRight className="text-muted size-5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  )
}
