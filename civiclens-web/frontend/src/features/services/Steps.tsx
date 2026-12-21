import { Check } from 'lucide-react'
import { SERVICE_STEPS, serviceStepIndex } from '@civiclens/shared'

export function Steps({ status }: { status: string }) {
  const current = serviceStepIndex(status)
  return (
    <ol className="flex" aria-label="Progress">
      {SERVICE_STEPS.map((label, i) => {
        const done = i < current
        return (
          <li key={label} aria-current={i === current ? 'step' : undefined} className="relative grid flex-1 justify-items-center gap-1.5 text-center text-[0.6875rem] sm:text-label">
            {i > 0 && <span aria-hidden className={`absolute top-3 right-[calc(50%+0.75rem)] h-0.5 w-[calc(100%-1.5rem)] ${i <= current ? 'bg-success' : 'bg-line'}`} />}
            <span aria-hidden className={`relative grid size-6 place-items-center rounded-full font-semibold ${done ? 'bg-success-soft text-success-ink' : i === current ? 'bg-primary text-on-primary' : 'bg-neutral-soft text-neutral-ink'}`}>
              {done ? <Check className="size-3.5" /> : i + 1}
            </span>
            <span className={done || i === current ? 'font-medium' : 'text-muted'}>{label}</span>
          </li>
        )
      })}
    </ol>
  )
}
