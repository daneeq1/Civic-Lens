import { CircleCheck, Construction, Eye, Send, type LucideIcon } from 'lucide-react'

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Send, title: 'Submitted', text: 'You describe the problem, mark the place and add photos.' },
  { icon: Eye, title: 'Acknowledged', text: 'The responsible department has seen your report.' },
  { icon: Construction, title: 'In Progress', text: 'Officials publish how far the work has come.' },
  { icon: CircleCheck, title: 'Resolved', text: 'You are notified, and everybody can see the result.' },
]

/** What happens to a report. It explains the product on the welcome page, beside the sign-in, and in the introduction. */
export function Journey({ onDark = false }: { onDark?: boolean }) {
  return (
    <ol aria-label="What happens to a report" className="relative">
      {STEPS.map(({ icon: Icon, title, text }, i) => (
        <li key={title} className="animate-rise relative flex gap-4 pb-6 last:pb-0" style={{ animationDelay: `${120 + i * 90}ms` }}>
          {i < STEPS.length - 1 && <span aria-hidden className={`absolute top-11 bottom-1 left-5 w-px ${onDark ? 'bg-white/25' : 'bg-line'}`} />}
          <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-full ${onDark ? 'bg-white/10 text-white ring-1 ring-white/25' : 'bg-primary-soft text-primary-ink'}`}>
            <Icon className="size-4.5" />
          </span>
          <span className="pt-0.5">
            <span className="block text-body font-semibold">{title}</span>
            <span className={`block text-small ${onDark ? 'text-white/80' : 'text-muted'}`}>{text}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
