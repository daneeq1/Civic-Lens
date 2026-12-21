import { Building2, Landmark, MapPin, MapPinned, UserRound, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { ISSUE_STATUSES, STATUS_DESCRIPTIONS, STATUS_LABELS, formatDate, formatDateTime, getRegionalMinister, type IssueDetailDto, type IssueStatus } from '@civiclens/shared'
import { Section } from '@/components/ui/Layout'
import { STATUS_META, statusIndex } from './meta'
import { PointMap } from './PointMap'

/** The days that are known; the other steps show no date. */
const dateOf = (issue: IssueDetailDto, status: IssueStatus) =>
  ({ submitted: issue.createdAt, acknowledged: issue.acknowledgedAt, in_progress: null, resolved: issue.resolvedAt })[status]

export function StatusSteps({ issue }: { issue: IssueDetailDto }) {
  const current = statusIndex(issue.status)
  return (
    <Section title="Status">
      <ol className="card p-5">
        {ISSUE_STATUSES.map((s, i) => {
          const { icon: Icon, fill } = STATUS_META[s]
          const reached = i <= current
          const date = reached && dateOf(issue, s)
          return (
            <li key={s} aria-current={i === current ? 'step' : undefined} className="relative flex gap-3.5 pb-5 last:pb-0">
              {i < ISSUE_STATUSES.length - 1 && <span aria-hidden className={`absolute top-8 bottom-0 left-4 w-0.5 -translate-x-1/2 ${i < current ? STATUS_META[issue.status].fill : 'bg-line'}`} />}
              <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full ${i === current ? `${fill} text-surface` : reached ? 'bg-neutral-soft text-ink' : 'border-line text-muted border'}`}>
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 pt-1">
                <p className={`text-small ${i === current ? 'font-semibold' : reached ? 'font-medium' : 'text-muted'}`}>{STATUS_LABELS[s]}</p>
                {date && <p className="text-muted text-caption">{formatDate(date)}</p>}
                {i === current && <p className="text-muted mt-0.5 text-caption">{STATUS_DESCRIPTIONS[s]}</p>}
              </div>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}

function InfoRow({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="relative py-3 pl-8">
      <dt className="text-muted text-caption">
        <Icon className="text-muted absolute top-3.5 left-0 size-4.5" aria-hidden />
        {label}
      </dt>
      <dd className="text-small font-medium break-words">{children}</dd>
    </div>
  )
}

export function Place({ issue }: { issue: IssueDetailDto }) {
  const minister = getRegionalMinister(issue.region)
  return (
    <Section title="Location">
      <div className="card overflow-hidden">
        <PointMap latitude={issue.latitude} longitude={issue.longitude} label={issue.title} />
        <dl className="rows px-4 py-1">
          <InfoRow icon={MapPin} label="Location">
            {issue.address ?? `${issue.latitude.toFixed(5)}, ${issue.longitude.toFixed(5)}`}{' '}
            <a
              href={`https://www.openstreetmap.org/?mlat=${issue.latitude}&mlon=${issue.longitude}#map=17/${issue.latitude}/${issue.longitude}`}
              target="_blank"
              rel="noreferrer"
              className="text-primary-ink whitespace-nowrap underline underline-offset-2"
            >
              Open in maps
            </a>
          </InfoRow>
          <InfoRow icon={MapPinned} label="Constituency">
            {issue.constituency}, {issue.region}
          </InfoRow>
          <InfoRow icon={Landmark} label="Member of Parliament">
            {issue.mp ?? 'Not listed'}
          </InfoRow>
          {issue.localGovernmentOffice && (
            <InfoRow icon={Building2} label="DCE/MCE Office">
              {issue.localGovernmentOffice}
            </InfoRow>
          )}
          {minister && (
            <InfoRow icon={UserRound} label="Regional Minister">
              {minister.name}
            </InfoRow>
          )}
        </dl>
      </div>
    </Section>
  )
}

const ACTIONS: Record<string, string> = { submitted: 'Report submitted', updated: 'Details updated', status_changed: 'Status changed' }

export function History({ issue }: { issue: IssueDetailDto }) {
  return (
    <Section title="History">
      <ol className="card rows px-4">
        {issue.history.map((h) => (
          <li key={h.id} className="py-3 text-small">
            <p className="font-medium">{h.note ?? ACTIONS[h.action] ?? h.action}</p>
            <p className="text-muted text-caption">
              {h.byName} · {formatDateTime(h.createdAt)}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  )
}
