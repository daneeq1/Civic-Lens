import { SERVICE_STATUS_LABELS, formatDate, type ServiceRequestDto, type ServiceStatus } from '@civiclens/shared'
import { Badge, type Tone } from '@/components/ui/Badge'
import { Steps } from './Steps'

const TONE: Record<ServiceStatus, Tone> = {
  submitted: 'neutral',
  processing: 'info',
  under_review: 'warning',
  completed: 'success',
}
export const RequestStatus = ({ status }: { status: ServiceStatus }) => <Badge tone={TONE[status]}>{SERVICE_STATUS_LABELS[status]}</Badge>

export function RequestCard({ request: r, showName = false, onOpen }: { request: ServiceRequestDto; showName?: boolean; onOpen: () => void }) {
  return (
    <article className="card lift relative p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-card font-semibold">
            <button type="button" onClick={onOpen} className="text-left after:absolute after:inset-0 after:rounded-card">
              {r.title}
            </button>
          </h3>
          <p className="text-muted text-caption">
            {r.trackingCode} · {formatDate(r.createdAt)}
            {showName && ` · ${r.requesterName}`}
          </p>
        </div>
        <RequestStatus status={r.status} />
      </div>
      <p className="text-muted mt-2 mb-5 line-clamp-2 text-small break-words">{r.description}</p>
      <Steps status={r.status} />
    </article>
  )
}
