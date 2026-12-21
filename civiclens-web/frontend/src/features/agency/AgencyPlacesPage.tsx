import { zodResolver } from '@hookform/resolvers/zod'
import { Building2, Plus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import {
  AGENCIES, AGENCY_INFO, PLACE_KIND_LABELS, REGION_NAMES, agencyPlaceSchema, shortRegionName, type Agency, type AgencyPlaceDto,
  type AgencyPlaceInput,
} from '@civiclens/shared'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { SelectField, TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Page, Section, Tabs } from '@/components/ui/Layout'
import { ListSkeleton } from '@/components/ui/Skeleton'
import { showErrors } from '@/hooks/formErrors'
import { useFilters } from '@/hooks/useFilters'
import { errorMessage } from '@/services/api'
import { toast } from '@/store/toasts'
import { useCreatePlace, useEditPlace, usePlaces } from './api'

const TABS = AGENCIES.map((a) => ({ value: a, label: AGENCY_INFO[a].name }))

function AddPlace({ agency }: { agency: Agency }) {
  const create = useCreatePlace()
  const kinds = AGENCY_INFO[agency].placeKinds
  const form = useForm<AgencyPlaceInput>({
    resolver: zodResolver(agencyPlaceSchema) as never,
    defaultValues: { agency, kind: kinds[0], name: '', region: '', address: '' },
  })
  const { errors } = form.formState
  const submit = form.handleSubmit((data) =>
    create.mutate(data, {
      onSuccess: (place) => (form.reset({ ...form.getValues(), name: '', address: '' }), toast.success(`${place.name} added`)),
      onError: (error) => showErrors(error, form.setError),
    }),
  )
  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
      {kinds.length > 1 && (
        <SelectField label="Kind *" error={errors.kind?.message} {...form.register('kind')}>
          {kinds.map((k) => (
            <option key={k} value={k}>
              {PLACE_KIND_LABELS[k]}
            </option>
          ))}
        </SelectField>
      )}
      <TextField label="Name *" maxLength={120} error={errors.name?.message} {...form.register('name')} />
      <SelectField label="Region *" error={errors.region?.message} {...form.register('region')}>
        <option value="">Select a region</option>
        {REGION_NAMES.map((name) => (
          <option key={name} value={name}>
            {shortRegionName(name)}
          </option>
        ))}
      </SelectField>
      <TextField label="Address (optional)" maxLength={200} error={errors.address?.message} {...form.register('address')} />
      <div className="sm:col-span-2">
        <FormError message={errors.root?.message} />
        <Button type="submit" icon={Plus} loading={create.isPending}>
          Add to the list
        </Button>
      </div>
    </form>
  )
}

function PlaceRow({ place }: { place: AgencyPlaceDto }) {
  const edit = useEditPlace()
  const toggle = () =>
    edit.mutate({ id: place.id, active: !place.active }, { onError: (error) => toast.error(errorMessage(error)) })
  return (
    <li className="border-line flex flex-wrap items-center gap-3 border-b py-3 last:border-b-0">
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{place.name}</span>
        <span className="text-muted block text-caption">
          {PLACE_KIND_LABELS[place.kind]} · {shortRegionName(place.region)}
          {place.address && ` · ${place.address}`}
        </span>
      </span>
      {!place.active && <Badge>Retired</Badge>}
      <Button size="sm" variant="outline" loading={edit.isPending} onClick={toggle} aria-label={`${place.active ? 'Retire' : 'Restore'} ${place.name}`}>
        {place.active ? 'Retire' : 'Restore'}
      </Button>
    </li>
  )
}

/** Until a list has entries, reporters skip the choice and officers decide which office handles a report. */
export function AgencyPlacesPage() {
  const filters = useFilters()
  const agency: Agency = filters.get('agency') === 'immigration' ? 'immigration' : 'police'
  return (
    <Page width="normal" title="Stations & Offices" subtitle="The places reporters can choose. Retired places stay on old reports.">
      <Tabs label="Agency" tabs={TABS} value={agency} onChange={(v) => filters.update({ agency: v })} />
      <div className="mt-5">
        <Section title="Add a place">
          <AddPlace key={agency} agency={agency} />
        </Section>
        <Section title="On the list">
          <QueryView query={usePlaces(agency, true)} skeleton={<ListSkeleton />}>
            {(places) =>
              places.length === 0 ? (
                <EmptyState icon={Building2} title="No places yet" message="Reporters skip this choice until the list has entries." />
              ) : (
                <ul className="card px-5">
                  {places.map((p) => (
                    <PlaceRow key={p.id} place={p} />
                  ))}
                </ul>
              )
            }
          </QueryView>
        </Section>
      </div>
    </Page>
  )
}
