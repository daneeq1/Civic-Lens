import type { ReactNode } from 'react'

export interface Bar {
  key: string
  label: ReactNode
  value: number
  text: string
}
/** Magnitude in one colour, with the number written beside every bar. */
export function Bars({ items }: { items: Bar[] }) {
  const max = Math.max(1, ...items.map((i) => i.value))
  return (
    <ul className="space-y-3">
      {items.map(({ key, label, value, text }) => (
        <li key={key} className="text-small">
          <div className="mb-1 flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">{label}</span>
            <span className="shrink-0 font-semibold tabular-nums">{text}</span>
          </div>
          <div aria-hidden className="bg-neutral-soft h-2 overflow-hidden rounded-full">
            <div className={`bg-chart-1 animate-grow h-full rounded-full ${value > 0 ? 'min-w-1.5' : ''}`} style={{ width: `${(value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
