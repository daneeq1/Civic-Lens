import { REGIONS, getRegion, shortRegionName } from '@civiclens/shared'
import { SelectField } from './ui/Field'

interface Place {
  region: string
  constituency: string
}
interface Props extends Place {
  onChange: (place: Place) => void
  errors?: { region?: string | undefined; constituency?: string | undefined }
}

export function ConstituencySelector({ region, constituency, onChange, errors = {} }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <SelectField label="Region *" value={region} error={errors.region} onChange={(e) => onChange({ region: e.target.value, constituency: '' })}>
        <option value="">Select your region</option>
        {REGIONS.map((r) => (
          <option key={r.name} value={r.name}>
            {shortRegionName(r.name)}
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Constituency *"
        value={constituency}
        disabled={!region}
        error={errors.constituency}
        onChange={(e) => onChange({ region, constituency: e.target.value })}
      >
        <option value="">{region ? 'Select your constituency' : 'Select a region first'}</option>
        {getRegion(region)?.constituencies.map((c) => (
          <option key={c.name} value={c.name}>
            {c.mp ? `${c.name} (${c.mp})` : c.name}
          </option>
        ))}
      </SelectField>
    </div>
  )
}
