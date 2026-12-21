import { Bell, ChevronRight, Menu as MenuIcon, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { APP_NAME, type UserDto } from '@civiclens/shared'
import { crumbsFor } from '@/app/navigation'
import { Logo, Wordmark } from '@/components/Logo'
import { Count } from '@/components/ui/Badge'
import { IconButton, iconButton } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Modal'
import { useUnreadCount } from '@/features/profile/notifications'
import { AccountMenu } from './AccountMenu'
import { CommandSearch } from './CommandSearch'
import { FooterLinks, NavLinks } from './NavLinks'
import { ReportLink } from './Sidebar'

function Breadcrumbs() {
  const crumbs = crumbsFor(useLocation().pathname)
  return (
    <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
      <ol className="flex items-center gap-1.5 text-small">
        {crumbs.map(({ label, to }, i) => (
          <li key={label} aria-current={i === crumbs.length - 1 ? 'page' : undefined} className="text-muted last:text-ink flex min-w-0 items-center gap-1.5 last:font-medium">
            {i > 0 && <ChevronRight className="text-muted size-3.5 shrink-0" aria-hidden />}
            {to ? (
              <Link to={to} className="hover:text-ink rounded-sm py-1 underline-offset-4 hover:underline">
                {label}
              </Link>
            ) : (
              <span className="truncate">{label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** The whole navigation as a drawer, for phones and tablets. */
function MenuDrawer({ user }: { user: UserDto }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <IconButton icon={MenuIcon} label="Open menu" aria-haspopup="dialog" onClick={() => setOpen(true)} />
      {open && (
        <Dialog look="drawer" label="Menu" onClose={close}>
          <div className="flex min-h-full flex-col gap-5 p-4">
            <div className="flex items-center justify-between">
              <Wordmark />
              <IconButton icon={X} label="Close menu" onClick={close} />
            </div>
            <ReportLink onOpen={close} />
            <nav aria-label="All pages" className="flex flex-1 flex-col gap-5">
              <NavLinks user={user} onOpen={close} />
              <FooterLinks profile onOpen={close} />
            </nav>
          </div>
        </Dialog>
      )}
    </>
  )
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent)

function SearchButton({ user }: { user: UserDto }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      setOpen(true)
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label="Search CivicLens"
        onClick={() => setOpen(true)}
        className="text-ink-2 hover:bg-hover sm:border-control/50 sm:hover:border-control sm:bg-surface sm:text-muted flex size-10 items-center justify-center gap-2.5 rounded-control text-small transition-colors sm:h-9 sm:w-56 sm:justify-start sm:border sm:px-3"
      >
        <Search className="size-4.5 shrink-0 sm:size-4" aria-hidden />
        <span className="hidden flex-1 text-left sm:block">Search</span>
        <kbd className="border-line bg-sunken hidden rounded border px-1.5 font-sans text-label font-medium lg:block">{isMac() ? '⌘ K' : 'Ctrl K'}</kbd>
      </button>
      {open && <CommandSearch user={user} onClose={() => setOpen(false)} />}
    </>
  )
}

function Notifications() {
  const unread = useUnreadCount()
  return (
    <Link to="/notifications" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} title="Notifications" className={iconButton}>
      <Bell className="size-4.5" aria-hidden />
      {unread > 0 && (
        <span aria-hidden className="absolute top-0.5 right-0.5">
          <Count label="unread">{unread}</Count>
        </span>
      )}
    </Link>
  )
}

export function TopBar({ user }: { user: UserDto }) {
  return (
    <header className="no-print bg-page border-line sticky top-0 z-30 border-b pt-[env(safe-area-inset-top)]">
      <div className="flex h-14 items-center gap-1 px-3 sm:gap-2 sm:px-6 lg:h-16 lg:px-8">
        <div className="flex flex-1 items-center gap-1 lg:hidden">
          <MenuDrawer user={user} />
          <Link to="/" aria-label={APP_NAME} className="rounded-full">
            <Logo size={34} />
          </Link>
        </div>
        <div className="hidden min-w-0 flex-1 lg:block">
          <Breadcrumbs />
        </div>
        <SearchButton user={user} />
        <Notifications />
        <AccountMenu user={user} />
      </div>
    </header>
  )
}
