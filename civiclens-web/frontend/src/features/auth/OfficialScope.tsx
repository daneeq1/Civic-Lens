import type { UseFormReturn } from 'react-hook-form'
import {
  ASSEMBLY_ROLES, CATEGORY_LABELS, MINISTRY_NAMES, REGION_NAMES, getCabinetMinister, getConstituency, getRegionalMinister, shortRegionName,
  type IssueCategory, type RegisterData,
} from '@civiclens/shared'
import { ConstituencySelector } from '@/components/ConstituencySelector'
import { PartyBadge } from '@/components/PartyBadge'
import { Badge } from '@/components/ui/Badge'
import { SelectField, TextField } from '@/components/ui/Field'
import type { OfficialRole } from './officials'

export interface OfficialForm {
  role: OfficialRole
  region: string
  constituency: string
  ministry: string
  assemblyRole: string
  district: string
  serviceNumber: string
  rank: string
  displayName: string
  email: string
  phoneNumber: string
  password: string
  acceptedTerms: boolean
}

type Form = UseFormReturn<OfficialForm, unknown, RegisterData>

/** Who currently holds the office, so a wrong choice is noticed. */
function Registering({ label, place, name, party }: { label: string; place: string; name?: string | undefined; party?: string | undefined }) {
  return (
    <div className="animate-drop rounded-control bg-primary-soft p-4 text-small">
      <p className="text-muted">{label}</p>
      <p className="text-primary-ink font-semibold">{place}</p>
      {name && (
        <p className="mt-1 flex flex-wrap items-center gap-2">
          {name} {party && <PartyBadge party={party} />}
        </p>
      )}
    </div>
  )
}

function RegionSelect({ form, label }: { form: Form; label: string }) {
  return (
    <SelectField label={label} error={form.formState.errors.region?.message} {...form.register('region')}>
      <option value="">Select your region</option>
      {REGION_NAMES.map((name) => (
        <option key={name} value={name}>
          {shortRegionName(name)}
        </option>
      ))}
    </SelectField>
  )
}

export function OfficialScope({ role, form }: { role: OfficialRole; form: Form }) {
  const { errors } = form.formState
  const [region, constituency, ministry] = form.watch(['region', 'constituency', 'ministry'])
  if (role === 'mp') {
    const seat = getConstituency(constituency)
    return (
      <>
        <ConstituencySelector
          region={region}
          constituency={constituency}
          errors={{ region: errors.region?.message, constituency: errors.constituency?.message }}
          onChange={(value) => {
            const options = { shouldValidate: form.formState.isSubmitted }
            form.setValue('region', value.region, options)
            form.setValue('constituency', value.constituency, options)
          }}
        />
        {seat && <Registering label="Registering as MP for:" place={seat.name} name={seat.mp} party={seat.party} />}
      </>
    )
  }
  if (role === 'regional_minister') {
    const minister = getRegionalMinister(region)
    return (
      <>
        <RegionSelect form={form} label="Region *" />
        {region && <Registering label="Registering as Regional Minister:" place={region} name={minister?.name} party={minister?.party} />}
      </>
    )
  }
  if (role === 'cabinet_minister') {
    const info = getCabinetMinister(ministry)
    return (
      <>
        <SelectField label="Ministry *" error={errors.ministry?.message} {...form.register('ministry')}>
          <option value="">Select your ministry</option>
          {MINISTRY_NAMES.map((name) => (
            <option key={name} value={name}>
              Ministry of {name}
            </option>
          ))}
        </SelectField>
        {info && (
          <>
            <Registering label="Registering as:" place={info.title} name={info.name} party={info.party} />
            <div>
              <p className="mb-2 text-small font-medium">Issue Categories You Can View:</p>
              <p className="flex flex-wrap gap-2">
                {info.categories.map((c) => (
                  <Badge key={c}>{CATEGORY_LABELS[c.toLowerCase() as IssueCategory] ?? c}</Badge>
                ))}
              </p>
            </div>
          </>
        )}
      </>
    )
  }
  if (role === 'police_officer' || role === 'immigration_officer') {
    return (
      <>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Service Number *" autoComplete="off" error={errors.serviceNumber?.message} {...form.register('serviceNumber')} />
          <TextField label="Rank *" placeholder="e.g. Inspector" error={errors.rank?.message} {...form.register('rank')} />
        </div>
        <RegionSelect form={form} label="Region you serve in *" />
      </>
    )
  }
  return (
    <>
      <SelectField label="Role *" error={errors.assemblyRole?.message} {...form.register('assemblyRole')}>
        <option value="">Select your role</option>
        {ASSEMBLY_ROLES.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </SelectField>
      <RegionSelect form={form} label="Region" />
      <TextField
        label="District / Municipality / Metro *"
        placeholder="e.g. Accra Metropolitan, Kumasi Metropolitan"
        error={errors.district?.message}
        {...form.register('district')}
      />
    </>
  )
}
