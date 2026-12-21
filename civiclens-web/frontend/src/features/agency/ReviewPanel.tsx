import { CircleCheck, Pencil, Send } from 'lucide-react'
import { useId } from 'react'
import { AGENCY_INFO, agencyCategoryLabel, shortRegionName, type AgencyPlaceDto, type CreateAgencyReportData } from '@civiclens/shared'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Facts } from '@/components/ui/Layout'
import { dateTime } from './meta'

interface ReviewProps {
  data: CreateAgencyReportData
  evidence: File[]
  places: AgencyPlaceDto[]
  sending: boolean
  error: string | undefined
  onEdit: () => void
  onSubmit: () => void
}

/** Step 8 of reporting: everything once more, before it is sent. */
export function ReviewPanel({ data, evidence, places, sending, error, onEdit, onSubmit }: ReviewProps) {
  const id = useId()
  const place = places.find((p) => p.id === data.placeId)
  const where = [place?.name, data.address, data.region && shortRegionName(data.region)].filter(Boolean).join(', ')
  return (
    <section aria-labelledby={id} className="card animate-drop space-y-5 p-5 sm:p-6">
      <div>
        <h2 id={id} className="text-section font-semibold">Review your report</h2>
        <p className="text-muted text-small">It goes to the {AGENCY_INFO[data.agency].name}. You cannot change it after sending, but you can add messages.</p>
      </div>
      <Facts
        items={[
          ['Category', agencyCategoryLabel(data.agency, data.category)],
          ['When', dateTime(data.incidentAt.toISOString())],
          ['Where', where || (data.latitude !== undefined ? 'Place marked on the map' : 'Not given')],
          ['Evidence', evidence.length === 0 ? 'None' : `${evidence.length} file${evidence.length === 1 ? '' : 's'}`],
          ['Your identity', data.isAnonymous ? 'Anonymous: hidden from officers' : 'Shared with the officers'],
        ]}
      />
      <div>
        <p className="mb-1 text-small font-medium">What happened</p>
        <p className="text-ink-2 rounded-control bg-sunken p-3 text-small whitespace-pre-wrap">{data.description}</p>
      </div>
      {error && (
        <p role="alert" className="text-danger text-small font-medium">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="outline" icon={Pencil} onClick={onEdit}>
          Edit
        </Button>
        <Button variant="secondary" icon={Send} loading={sending} onClick={onSubmit}>
          Submit report
        </Button>
      </div>
    </section>
  )
}

/** Steps 9 and 10: the tracking number, and the way to follow the report. */
export function Submitted({ id, trackingCode, agencyName }: { id: string; trackingCode: string; agencyName: string }) {
  return (
    <section aria-label="Report submitted" className="card animate-drop p-6 text-center sm:p-8">
      <CircleCheck className="text-success mx-auto mb-3 size-12" aria-hidden />
      <h2 className="text-section font-semibold">Report submitted</h2>
      <p className="text-muted mt-1 text-small">Your report to the {agencyName} has been received. Keep this tracking number:</p>
      <p className="bg-sunken mx-auto mt-4 w-fit rounded-control px-5 py-3 font-mono text-card font-bold tracking-wide tabular-nums">{trackingCode}</p>
      <p className="text-muted mt-4 text-small">You will be notified when its status changes or an officer writes to you.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink to={`/confidential-reports/${id}`}>Track this report</ButtonLink>
        <ButtonLink to="/" variant="outline">
          Home
        </ButtonLink>
      </div>
    </section>
  )
}
