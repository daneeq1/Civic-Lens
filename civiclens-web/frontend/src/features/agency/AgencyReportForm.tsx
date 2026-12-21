import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch, type Resolver } from 'react-hook-form'
import { AGENCY_INFO, createAgencyReportSchema, type Agency, type CreateAgencyReportData } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { FormError } from '@/components/ui/FormError'
import { FormPart } from '@/components/ui/FormPart'
import { Page } from '@/components/ui/Layout'
import { LeaveDialog } from '@/components/ui/Modal'
import { showErrors } from '@/hooks/formErrors'
import { useUnsavedWarning } from '@/hooks/useUnsavedWarning'
import { errorMessage } from '@/services/api'
import { useCreateReport, usePlaces } from './api'
import { EmergencyCallout } from './EmergencyCallout'
import { EvidencePicker } from './EvidencePicker'
import { CategoryField, IncidentFields, OptionalLocation, PlaceFields, PrivacyFields, type ReportValues } from './ReportFields'
import { ReviewPanel, Submitted } from './ReviewPanel'

/** The rules are built for each check, so "not in the future" uses the time of the check. */
const resolver: Resolver<ReportValues, unknown, CreateAgencyReportData> = (values, context, options) =>
  (zodResolver(createAgencyReportSchema()) as unknown as Resolver<ReportValues, unknown, CreateAgencyReportData>)(values, context, options)

function useReportForm(agency: Agency) {
  return useForm<ReportValues, unknown, CreateAgencyReportData>({
    resolver,
    defaultValues: {
      agency, category: '', description: '', incidentAt: '', address: '', region: '', placeId: '', isAnonymous: true, confirmFacts: false,
    },
  })
}

/** Steps 4 to 10 of reporting to an agency: category, incident, place, identity, review, tracking number. */
export function AgencyReportForm({ agency }: { agency: Agency }) {
  const info = AGENCY_INFO[agency]
  const form = useReportForm(agency)
  const places = usePlaces(agency).data ?? []
  const create = useCreateReport()
  const [evidence, setEvidence] = useState<File[]>([])
  const [review, setReview] = useState<CreateAgencyReportData | null>(null)
  const { description, isAnonymous, latitude, longitude, region } = useWatch({ control: form.control })
  const blocker = useUnsavedWarning(!create.isSuccess && !!(description || evidence.length))
  const point = latitude === undefined || longitude === undefined ? null : { latitude, longitude }

  const toReview = form.handleSubmit((data) => {
    setReview(data)
    window.scrollTo({ top: 0 })
  })
  const send = () => {
    if (!review) return
    create.mutate(
      { data: review, evidence },
      {
        // Field problems belong beside the fields, so the form comes back.
        onError: (error) => {
          showErrors(error, form.setError)
          if (Object.keys(form.formState.errors).some((k) => k !== 'root')) setReview(null)
        },
      },
    )
  }

  if (create.data) {
    return (
      <Page width="narrow" title={`Report to the ${info.name}`}>
        <Submitted id={create.data.id} trackingCode={create.data.trackingCode} agencyName={info.name} />
      </Page>
    )
  }
  return (
    <Page back width="narrow" title={`Report to the ${info.name}`} subtitle="Confidential. Fields with a star are needed.">
      <div className="space-y-5">
        <EmergencyCallout />
        {review ? (
          <ReviewPanel
            data={review}
            evidence={evidence}
            places={places}
            sending={create.isPending}
            error={create.isError ? errorMessage(create.error) : undefined}
            onEdit={() => setReview(null)}
            onSubmit={send}
          />
        ) : (
          <form onSubmit={(e) => void toReview(e)} noValidate className="space-y-5">
            <FormPart number={1} title="What kind of incident?" text="Choose the closest category.">
              <CategoryField form={form} agency={agency} />
            </FormPart>
            <FormPart number={2} title="What happened?" text="Facts help most: what, when, who, and what you have as evidence.">
              <IncidentFields form={form} length={description?.length ?? 0} />
              <EvidencePicker files={evidence} onChange={setEvidence} />
            </FormPart>
            <FormPart number={3} title="Where did it happen?" text="All optional. Leave out anything that could identify you.">
              <PlaceFields form={form} agency={agency} places={places} region={region ?? ''} />
              <OptionalLocation form={form} point={point} region={region ?? ''} />
            </FormPart>
            <FormPart number={4} title="Your identity" text="You stay signed in either way, so you can follow the report.">
              <PrivacyFields form={form} isAnonymous={isAnonymous ?? true} />
            </FormPart>
            <FormError message={form.formState.errors.root?.message} />
            <Button type="submit" icon={ArrowRight} className="w-full">
              Review report
            </Button>
          </form>
        )}
      </div>
      <LeaveDialog blocker={blocker} />
    </Page>
  )
}

export const PoliceReportPage = () => <AgencyReportForm agency="police" />
export const ImmigrationReportPage = () => <AgencyReportForm agency="immigration" />
