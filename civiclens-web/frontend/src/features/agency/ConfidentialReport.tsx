import { Megaphone } from 'lucide-react'
import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import { AGENCY_INFO, AGENCY_STATUS_LABELS, ESCALATION_WAIT_DAYS, type AgencyReportDto } from '@civiclens/shared'
import { Badge } from '@/components/ui/Badge'
import { QueryView } from '@/components/ui/Feedback'
import { Facts, Page } from '@/components/ui/Layout'
import { Notice } from '@/components/ui/Notice'
import { DetailSkeleton } from '@/components/ui/Skeleton'
import { PointMap } from '@/features/issues/PointMap'
import { useReport } from './api'
import { EscalateButton, ReporterCard, RevealButton, StatusForm } from './HandlerTools'
import { AGENCY_STATUS_META, dateTime } from './meta'
import { EvidenceList, Messages, Timeline } from './ReportParts'

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="mb-4 text-section font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function Incident({ report }: { report: AgencyReportDto }) {
  const where = [report.place?.name, report.address, report.region].filter(Boolean).join(', ')
  return (
    <Block title="What was reported">
      <Facts
        className="mb-4"
        items={[
          ['Category', report.categoryLabel],
          ['When it happened', dateTime(report.incidentAt)],
          ['Where', where || 'Not given'],
          ['Received', dateTime(report.createdAt)],
        ]}
      />
      <p className="text-ink-2 whitespace-pre-wrap">{report.description}</p>
      {report.latitude !== null && report.longitude !== null && (
        <div className="mt-4 overflow-hidden rounded-control">
          <PointMap latitude={report.latitude} longitude={report.longitude} label="Place of the incident" />
        </div>
      )}
    </Block>
  )
}

function Side({ report }: { report: AgencyReportDto }) {
  const handler = report.viewer === 'handler'
  return (
    <div className="space-y-5">
      <Block title="Progress">
        <Timeline events={report.timeline} />
      </Block>
      {handler && (
        <Block title="Reporter">
          <ReporterCard report={report} />
          {report.canReveal && (
            <div className="mt-4">
              <RevealButton reportId={report.id} />
            </div>
          )}
        </Block>
      )}
      {handler && report.nextStatuses.length > 0 && (
        <Block title="Handle the report">
          <StatusForm report={report} />
        </Block>
      )}
      {!handler && report.canEscalate && (
        <Block title="No progress?">
          <p className="text-muted mb-4 text-small">It has been open for over {ESCALATION_WAIT_DAYS} days. You can ask administrators to look at it.</p>
          <EscalateButton reportId={report.id} />
        </Block>
      )}
    </div>
  )
}

function ReportView({ report }: { report: AgencyReportDto }) {
  const meta = AGENCY_STATUS_META[report.status]
  const handler = report.viewer === 'handler'
  return (
    <Page
      back
      width="wide"
      title={report.trackingCode}
      subtitle={`${AGENCY_INFO[report.agency].name} · ${report.categoryLabel}`}
      actions={
        <Badge tone={meta.tone} icon={meta.icon}>
          {AGENCY_STATUS_LABELS[report.status]}
        </Badge>
      }
    >
      {report.escalatedAt && (
        <Notice tone="warning" icon={Megaphone} className="mb-5">
          Escalated on {dateTime(report.escalatedAt)}.
        </Notice>
      )}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-5">
          <Incident report={report} />
          <Block title="Evidence">
            <EvidenceList items={report.evidence} />
          </Block>
          <Block title="Messages">
            <Messages
              reportId={report.id}
              messages={report.messages}
              hint={handler ? 'The reporter is told about new messages. Anonymous reporters stay hidden.' : 'Only the officers handling your report read these messages.'}
            />
          </Block>
        </div>
        <Side report={report} />
      </div>
    </Page>
  )
}

export function ConfidentialReport({ id }: { id: string }) {
  const query = useReport(id)
  return (
    <QueryView query={query} skeleton={<DetailSkeleton />}>
      {(report) => <ReportView report={report} />}
    </QueryView>
  )
}

export function ConfidentialReportPage() {
  const { id = '' } = useParams()
  return <ConfidentialReport key={id} id={id} />
}
