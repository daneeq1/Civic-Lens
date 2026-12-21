import { PhoneCall } from 'lucide-react'
import { POLICE_EMERGENCY_NUMBERS } from '@civiclens/shared'

/** CivicLens is not watched around the clock, so danger now means a phone call. */
export function EmergencyCallout() {
  return (
    <aside aria-label="Emergencies" className="bg-danger-soft text-danger-ink rounded-card border border-danger/25 p-4 sm:flex sm:items-center sm:gap-5 sm:p-5">
      <div className="mb-3 min-w-0 flex-1 sm:mb-0">
        <p className="font-semibold">In danger right now?</p>
        <p className="text-small">Call the police. Reports here are read in office hours and are not an emergency service.</p>
      </div>
      <div className="flex shrink-0 gap-2">
        {POLICE_EMERGENCY_NUMBERS.map((number) => (
          <a
            key={number}
            href={`tel:${number}`}
            className="bg-danger text-on-danger hover:bg-danger-hover active:bg-danger-active focus-visible:outline-focus inline-flex min-h-11 items-center gap-2 rounded-control px-4 font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <PhoneCall className="size-4.5" aria-hidden />
            Call {number}
          </a>
        ))}
      </div>
    </aside>
  )
}
