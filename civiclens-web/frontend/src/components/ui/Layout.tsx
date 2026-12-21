import { ArrowLeft, ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import type { PageMeta } from '@civiclens/shared'
import { useTitle } from '@/hooks/useTitle'
import { Button, IconButton } from './Button'

interface PageProps {
  title: string
  subtitle?: ReactNode
  /** For pages below another one, such as a single report. */
  back?: boolean
  actions?: ReactNode
  /** "narrow" for reading and forms, "wide" for tables and dashboards. */
  width?: 'narrow' | 'normal' | 'wide'
  children: ReactNode
}
const WIDTHS = { narrow: 'max-w-3xl', normal: 'max-w-5xl', wide: 'max-w-6xl' }

export function Page({ title, subtitle, back, actions, width = 'normal', children }: PageProps) {
  const navigate = useNavigate()
  const goBack = () => {
    // Where the router counts its own pages. Opened from a link, there is none before, also after a sign-in on the way.
    const { idx = 0 } = (window.history.state ?? {}) as { idx?: number }
    void (idx > 0 ? navigate(-1) : navigate('/'))
  }
  useTitle(title)
  return (
    <div className={`animate-page mx-auto px-4 pt-5 pb-8 sm:px-6 lg:px-8 lg:pt-8 ${WIDTHS[width]}`}>
      <header className="mb-6 flex flex-wrap items-start gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-1 basis-60 items-start gap-2">
          {back && <IconButton icon={ArrowLeft} label="Back" className="no-print -mt-1 -ml-2.5" onClick={goBack} />}
          <div className="min-w-0">
            <h1 className="text-title font-bold break-words">{title}</h1>
            {subtitle && <p className="text-muted mt-1 text-body">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="no-print flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </header>
      {children}
    </div>
  )
}

export function Section({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="mb-9">
      <div className="mb-3.5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <h2 className="text-section font-semibold">{title}</h2>
          {subtitle && <p className="text-muted text-small">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export interface Tab {
  value: string
  label: string
  icon?: LucideIcon
}
const LOOKS = {
  /** Views of a page */
  line: {
    row: 'border-line mb-6 gap-1 border-b',
    tab: 'relative -mb-px min-h-11 px-3 text-muted hover:text-ink aria-pressed:text-primary-ink after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 after:transition-transform after:duration-300 after:ease-out-expo aria-pressed:after:scale-x-100',
  },
  /** Filters of a list */
  chips: {
    row: 'mb-5 gap-2 p-0.5',
    tab: 'min-h-9 rounded-full border border-line bg-surface px-3.5 text-ink-2 hover:border-control aria-pressed:border-transparent aria-pressed:bg-inverse aria-pressed:text-on-inverse',
  },
} as const

/** Radio semantics: one choice out of a few, which also filters a list. */
export function Tabs({ label, tabs, value, onChange, look = 'line' }: { label: string; tabs: Tab[]; value: string; onChange: (value: string) => void; look?: keyof typeof LOOKS }) {
  const group = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // On narrow screens the chosen tab may lie outside the visible part of the row.
    const row = group.current
    const chosen = row?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (row && chosen) row.scrollLeft = chosen.offsetLeft - row.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2
  }, [value])
  const style = LOOKS[look]
  return (
    <div ref={group} role="group" aria-label={label} className={`no-print scroll-row flex ${style.row}`}>
      {tabs.map(({ value: v, label: text, icon: Icon }) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)} className={`flex shrink-0 items-center gap-2 text-small font-medium whitespace-nowrap transition-colors focus-visible:-outline-offset-2 ${style.tab}`}>
          {Icon && <Icon className="size-4" aria-hidden />}
          {text}
        </button>
      ))}
    </div>
  )
}

export function Pagination({ meta, onPage }: { meta: PageMeta; onPage: (page: number) => void }) {
  if (meta.pages <= 1) return null
  const go = (page: number) => {
    onPage(page)
    window.scrollTo({ top: 0 })
  }
  return (
    <nav aria-label="Pages" className="no-print mt-6 flex items-center justify-between gap-4">
      <Button variant="outline" size="sm" icon={ChevronLeft} aria-disabled={meta.page <= 1} onClick={() => go(meta.page - 1)}>
        Previous
      </Button>
      <span className="text-muted text-small tabular-nums">
        Page {meta.page} of {meta.pages}
      </span>
      <Button variant="outline" size="sm" className="flex-row-reverse" icon={ChevronRight} aria-disabled={meta.page >= meta.pages} onClick={() => go(meta.page + 1)}>
        Next
      </Button>
    </nav>
  )
}

/** Names and values, such as the details of an account. Empty values are left out. */
export function Facts({ items, className = '' }: { items: [label: string, value: ReactNode][]; className?: string }) {
  return (
    <dl className={`rows text-small ${className}`}>
      {items.map(
        ([label, value]) =>
          value && (
            <div key={label} className="flex justify-between gap-6 py-2.5">
              <dt className="text-muted shrink-0">{label}</dt>
              <dd className="min-w-0 text-right font-medium break-words">{value}</dd>
            </div>
          ),
      )}
    </dl>
  )
}
