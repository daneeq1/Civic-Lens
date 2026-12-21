import { MapPin, X } from 'lucide-react'
import { useState } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import {
  AGENCY_DESCRIPTION, AGENCY_INFO, REGION_NAMES, categoriesFor, normalizeRegion, shortRegionName, type Agency, type AgencyPlaceDto,
  type CreateAgencyReportData,
} from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { Checkbox, RadioCards, SelectField, TextArea, TextField } from '@/components/ui/Field'
import { LocationPicker } from '@/features/issues/LocationPicker'
import type { Point } from '@/hooks/useGeolocation'

export interface ReportValues {
  agency: Agency
  category: string
  description: string
  /** As the browser's date and time field gives it, in local time. */
  incidentAt: string
  latitude?: number | undefined
  longitude?: number | undefined
  address: string
  region: string
  placeId: string
  isAnonymous: boolean
  confirmFacts: boolean
}
export type ReportFormApi = UseFormReturn<ReportValues, unknown, CreateAgencyReportData>

/** The latest time the date field offers: now, in the browser's own time zone. */
export function localNow(now = new Date()): string {
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}

export function CategoryField({ form, agency }: { form: ReportFormApi; agency: Agency }) {
  return (
    <SelectField label="Category *" error={form.formState.errors.category?.message} {...form.register('category')}>
      <option value="">Select a category</option>
      {categoriesFor(agency).map((c) => (
        <option key={c.key} value={c.key}>
          {c.label}
        </option>
      ))}
    </SelectField>
  )
}

export function IncidentFields({ form, length }: { form: ReportFormApi; length: number }) {
  const { errors } = form.formState
  return (
    <>
      <TextArea
        label="What happened? *"
        placeholder="Describe the incident: what you saw or experienced, who was involved and what was said or done."
        rows={6}
        maxLength={AGENCY_DESCRIPTION.max}
        hint={`${length} of ${AGENCY_DESCRIPTION.max} characters`}
        error={errors.description?.message}
        {...form.register('description')}
      />
      <TextField label="When did it happen? *" type="datetime-local" max={localNow()} error={errors.incidentAt?.message} {...form.register('incidentAt')} />
    </>
  )
}

const placeLabel = (agency: Agency) => (agency === 'police' ? 'Police station (optional)' : 'Immigration office or border checkpoint (optional)')

export function PlaceFields({ form, agency, places, region }: { form: ReportFormApi; agency: Agency; places: AgencyPlaceDto[]; region: string }) {
  const { errors } = form.formState
  const nearby = region ? places.filter((p) => p.region === normalizeRegion(region)) : places
  return (
    <>
      <SelectField label="Region (optional)" error={errors.region?.message} {...form.register('region', { onChange: () => form.setValue('placeId', '') })}>
        <option value="">Select a region</option>
        {REGION_NAMES.map((name) => (
          <option key={name} value={name}>
            {shortRegionName(name)}
          </option>
        ))}
      </SelectField>
      {places.length > 0 ? (
        <SelectField label={placeLabel(agency)} error={errors.placeId?.message} {...form.register('placeId')}>
          <option value="">Not sure, or none</option>
          {nearby.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · {shortRegionName(p.region)}
            </option>
          ))}
        </SelectField>
      ) : (
        <p className="text-muted text-small">The {AGENCY_INFO[agency].shortName.toLowerCase()} will decide which office handles your report.</p>
      )}
      <TextField label="Address or landmark (optional)" maxLength={300} error={errors.address?.message} {...form.register('address')} />
    </>
  )
}

/** The map opens only when asked for, so nobody shares a position by accident. */
export function OptionalLocation({ form, point, region }: { form: ReportFormApi; point: Point | null; region: string }) {
  const [open, setOpen] = useState(point !== null)
  const set = (p: Point | null) => {
    form.setValue('latitude', p?.latitude, { shouldDirty: true })
    form.setValue('longitude', p?.longitude, { shouldDirty: true })
  }
  if (!open) {
    return (
      <Button variant="outline" icon={MapPin} onClick={() => setOpen(true)}>
        Add the place on a map
      </Button>
    )
  }
  return (
    <div className="space-y-2">
      <LocationPicker optional point={point} region={region} auto={false} onPick={set} error={form.formState.errors.latitude?.message} />
      <Button size="sm" variant="ghost" icon={X} onClick={() => (set(null), setOpen(false))}>
        Leave the map out
      </Button>
    </div>
  )
}

export function PrivacyFields({ form, isAnonymous }: { form: ReportFormApi; isAnonymous: boolean }) {
  const { errors } = form.formState
  return (
    <>
      <RadioCards
        label="Who may see that it was you?"
        name="isAnonymous"
        value={isAnonymous ? 'anonymous' : 'named'}
        onChange={(v) => form.setValue('isAnonymous', v === 'anonymous', { shouldDirty: true })}
        columns="sm:grid-cols-2"
        options={[
          { value: 'anonymous', label: 'Anonymous', text: 'Officers never see your name or contact details. They can still write to you here.' },
          { value: 'named', label: 'With my name', text: 'Officers see your name, e-mail and phone number, so they can contact you directly.' },
        ]}
      />
      <Checkbox error={errors.confirmFacts?.message} {...form.register('confirmFacts')}>
        My report describes a specific incident that I saw, experienced or have evidence of. It is not based on assumptions about anyone's
        nationality, ethnicity or appearance.
      </Checkbox>
    </>
  )
}
