import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

const TONES = {
  neutral: 'bg-neutral-soft text-neutral-ink',
  info: 'bg-info-soft text-info-ink',
  success: 'bg-success-soft text-success-ink',
  warning: 'bg-warning-soft text-warning-ink',
  danger: 'bg-danger-soft text-danger-ink',
  accent: 'bg-accent-soft text-accent-ink',
} as const
export type Tone = keyof typeof TONES

export function Badge({ children, tone = 'neutral', icon: Icon }: { children: ReactNode; tone?: Tone; icon?: LucideIcon }) {
  return (
    <span className={`inline-flex h-fit shrink-0 items-center gap-1.5 rounded-md px-2 py-0.75 text-label font-semibold ${TONES[tone]}`}>
      {Icon && <Icon className="size-3.5" aria-hidden />}
      {children}
    </span>
  )
}

/** For headings and menu entries. */
export const Count = ({ children, label }: { children: number; label: string }) => (
  <span className="bg-danger text-on-danger grid h-4.5 min-w-4.5 place-items-center rounded-full px-1 text-[0.6875rem] leading-none font-bold tabular-nums">
    <span aria-hidden>{children > 99 ? '99+' : children}</span>
    <span className="sr-only">
      {children} {label}
    </span>
  </span>
)
