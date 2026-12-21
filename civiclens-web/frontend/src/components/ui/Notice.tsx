import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

const TONES = {
  info: { icon: Info, style: 'bg-info-soft text-info-ink' },
  success: { icon: CircleCheck, style: 'bg-success-soft text-success-ink' },
  warning: { icon: TriangleAlert, style: 'bg-warning-soft text-warning-ink' },
  danger: { icon: CircleAlert, style: 'bg-danger-soft text-danger-ink' },
} as const

/** A message that belongs to the page and stays; passing ones are toasts. */
export function Notice({ tone = 'info', icon, title, role, action, className = '', children }: {
  tone?: keyof typeof TONES
  icon?: LucideIcon
  title?: string
  role?: 'alert' | 'status' | 'note'
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  const { icon: Default, style } = TONES[tone]
  const Icon = icon ?? Default
  return (
    <div role={role} className={`flex items-start gap-3 rounded-control px-4 py-3 text-small ${style} ${className}`}>
      <Icon className="mt-0.5 size-4.5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
      {action}
    </div>
  )
}
