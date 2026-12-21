import { Bell, History, IdCard, Info, Lock, Palette, ShieldCheck, SlidersHorizontal, UserRound, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useT } from '@/hooks/useSession'
import { useTitle } from '@/hooks/useTitle'

const LINKS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/settings', label: 'General', icon: SlidersHorizontal },
  { to: '/settings/account', label: 'Account', icon: UserRound },
  { to: '/settings/appearance', label: 'Appearance', icon: Palette },
  { to: '/settings/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings/security', label: 'Security', icon: Lock },
  { to: '/privacy', label: 'Data privacy', icon: ShieldCheck },
  { to: '/verification', label: 'Identity verification', icon: IdCard },
  { to: '/activity', label: 'Activity log', icon: History },
  { to: '/settings/about', label: 'About', icon: Info },
]

const LINK =
  'flex min-h-10 shrink-0 items-center gap-2.5 rounded-control px-3 text-small font-medium whitespace-nowrap text-ink-2 transition-colors hover:bg-hover hover:text-ink aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-ink focus-visible:-outline-offset-2'

/** The list of settings stays beside the opened one; on phones it is a row above it. */
export function SettingsLayout() {
  const t = useT()
  const { pathname } = useLocation()
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const row = list.current
    const chosen = row?.querySelector<HTMLElement>('[aria-current=page]')
    if (row && chosen) row.scrollLeft = chosen.offsetLeft - row.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2
  }, [pathname])
  return (
    <div className="mx-auto max-w-5xl px-4 pt-5 pb-8 sm:px-6 lg:grid lg:grid-cols-[12.5rem_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:pt-8">
      <nav aria-label={t('settings')} className="no-print mb-6 lg:mb-0">
        <ul ref={list} className="scroll-row -mx-4 flex gap-1 px-4 sm:-mx-6 sm:px-6 lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:px-0">
          {LINKS.map(({ to, label, icon: Icon }) => (
            <li key={to} className="shrink-0">
              <NavLink to={to} end className={LINK}>
                <Icon className="size-4.5" aria-hidden />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="max-w-2xl min-w-0">
        <Outlet />
      </div>
    </div>
  )
}

export function SettingsPage({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  useTitle(title)
  return (
    <div className="animate-page">
      <header className="mb-7">
        <h1 className="text-title font-bold">{title}</h1>
        <p className="text-muted mt-1">{subtitle}</p>
      </header>
      {children}
    </div>
  )
}
