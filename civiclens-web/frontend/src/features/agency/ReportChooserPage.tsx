import { ArrowRight, Construction, Plane, ShieldCheck, Siren, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { AGENCY_INFO } from '@civiclens/shared'
import { Page } from '@/components/ui/Layout'
import { EmergencyCallout } from './EmergencyCallout'

interface Choice {
  to: string
  title: string
  text: string
  note: string
  icon: LucideIcon
  tile: string
}

const CHOICES: Choice[] = [
  {
    to: '/report/local',
    title: 'Local issue',
    text: 'Roads, sanitation, water, power and other public services.',
    note: 'Public: others can see and support it.',
    icon: Construction,
    tile: 'bg-secondary text-on-secondary',
  },
  {
    to: '/report/police',
    title: AGENCY_INFO.police.name,
    text: AGENCY_INFO.police.summary,
    note: 'Confidential: only approved police officers read it.',
    icon: Siren,
    tile: 'bg-primary text-on-primary',
  },
  {
    to: '/report/immigration',
    title: AGENCY_INFO.immigration.name,
    text: AGENCY_INFO.immigration.summary,
    note: 'Confidential: only approved immigration officers read it.',
    icon: Plane,
    tile: 'bg-primary text-on-primary',
  },
]

function ChoiceCard({ choice }: { choice: Choice }) {
  const Icon = choice.icon
  return (
    <li>
      <Link to={choice.to} className="card lift group flex h-full items-start gap-4 p-5">
        <span className={`grid size-12 shrink-0 place-items-center rounded-control ${choice.tile}`}>
          <Icon className="size-6" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-card font-semibold">{choice.title}</span>
          <span className="text-ink-2 mt-1 block text-small">{choice.text}</span>
          <span className="text-muted mt-2 block text-caption">{choice.note}</span>
        </span>
        <ArrowRight className="text-primary-ink mt-1 size-5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </li>
  )
}

/** Step 3 of reporting: who should receive it. */
export function ReportChooserPage() {
  return (
    <Page back width="narrow" title="Submit a Report" subtitle="Choose who should receive it.">
      <div className="space-y-6">
        <EmergencyCallout />
        <ul className="grid gap-3">
          {CHOICES.map((choice) => (
            <ChoiceCard key={choice.to} choice={choice} />
          ))}
        </ul>
        <p className="text-muted flex items-start gap-2 text-small">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
          Police and immigration reports stay inside CivicLens. They are not sent to the agencies' own systems until an official
          arrangement with them is in place.
        </p>
      </div>
    </Page>
  )
}
