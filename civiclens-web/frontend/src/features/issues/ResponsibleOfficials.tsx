import { Building2, Landmark, MapPinned, UserRound, type LucideIcon } from 'lucide-react'
import { getConstituency, getLocalGovernmentOffice, getPrimaryCabinetMinister, getRegionalMinister } from '@civiclens/shared'
import { PartyBadge } from '@/components/PartyBadge'

interface Official {
  icon: LucideIcon
  title: string
  name: string
  subtitle?: string | undefined
  party?: string | undefined
  description?: string | undefined
}

function officialsFor(region: string, constituency: string, category: string): Official[] {
  const regional = getRegionalMinister(region)
  const sector = getPrimaryCabinetMinister(category)
  const office = getLocalGovernmentOffice({ constituency, region })
  const seat = getConstituency(constituency)
  return [
    ...(regional ? [{ icon: MapPinned, title: 'Regional Minister', name: regional.name, subtitle: regional.title, party: regional.party }] : []),
    ...(sector ? [{ icon: UserRound, title: 'Sector Minister', name: sector.name, subtitle: sector.title, description: sector.description }] : []),
    ...(office ? [{ icon: Building2, title: 'Local Government Office', name: office, subtitle: 'District / Municipal / Metropolitan Assembly' }] : []),
    ...(seat ? [{ icon: Landmark, title: 'Member of Parliament', name: seat.mp || 'Not listed', subtitle: `${seat.name} Constituency`, party: seat.party }] : []),
  ]
}

export function ResponsibleOfficials(props: { region: string; constituency: string; category: string }) {
  if (!props.region)
    return (
      <section aria-labelledby="officials" className="border-control/50 rounded-card border border-dashed p-5">
        <h2 id="officials" className="font-semibold">
          Responsible Officials
        </h2>
        <p className="text-muted mt-1 text-small">Choose the region and constituency to see who receives your report.</p>
      </section>
    )
  const officials = officialsFor(props.region, props.constituency, props.category)
  return (
    <section aria-labelledby="officials" className="card p-5">
      <h2 id="officials" className="font-semibold">
        Responsible Officials
      </h2>
      <p className="text-muted text-small">Your issue will be directed to these officials</p>
      <ul className="rows mt-2 -mb-2">
        {officials.map(({ icon: Icon, title, name, subtitle, party, description }) => (
          <li key={title} className="flex gap-3 py-3">
            <Icon className="text-muted mt-0.5 size-4.5 shrink-0" aria-hidden />
            <div className="min-w-0 text-small">
              <p className="text-muted text-caption">{title}</p>
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                {name} {party && <PartyBadge party={party} />}
              </p>
              <p className="text-muted text-caption">{subtitle}</p>
              {description && <p className="text-muted mt-1 text-caption">{description}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
