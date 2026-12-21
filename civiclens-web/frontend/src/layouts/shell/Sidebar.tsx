import { PanelLeftClose, PanelLeftOpen, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { APP_NAME, type UserDto } from '@civiclens/shared'
import { Logo, Wordmark } from '@/components/Logo'
import { Tooltip } from '@/components/ui/Tooltip'
import { useT } from '@/hooks/useSession'
import { useDisplay } from '@/store/display'
import { FooterLinks, NavLinks } from './NavLinks'

export function ReportLink({ narrow = false, onOpen }: { narrow?: boolean; onOpen?: () => void }) {
  const label = useT()('report_issue')
  return (
    <Tooltip text={label} off={!narrow}>
      <Link
        to="/report"
        {...(onOpen && { onClick: onOpen })}
        className="bg-secondary text-on-secondary hover:bg-secondary-hover active:bg-secondary-active flex min-h-11 items-center justify-center gap-2 rounded-control text-small font-semibold transition-colors"
      >
        <Plus className="size-5 shrink-0" aria-hidden />
        <span className={narrow ? 'sr-only' : ''}>{label}</span>
      </Link>
    </Tooltip>
  )
}

/** Beside the page on wide screens. Its width is a setting of this browser. */
export function Sidebar({ user }: { user: UserDto }) {
  const { narrowSidebar: narrow, change } = useDisplay()
  const Toggle = narrow ? PanelLeftOpen : PanelLeftClose
  return (
    <aside className={`no-print border-line bg-surface fixed inset-y-0 left-0 z-40 hidden flex-col border-r lg:flex ${narrow ? 'w-19' : 'w-64'}`}>
      <div className={`flex h-16 shrink-0 items-center ${narrow ? 'justify-center' : 'px-5'}`}>
        <Link to="/" aria-label={APP_NAME} className="rounded-control">
          {narrow ? <Logo size={38} /> : <Wordmark />}
        </Link>
      </div>
      <div className="px-3 pt-1 pb-4">
        <ReportLink narrow={narrow} />
      </div>
      <nav aria-label="Main navigation" className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-3 pb-4 [scrollbar-width:thin]">
        <NavLinks user={user} narrow={narrow} />
        <FooterLinks narrow={narrow} />
      </nav>
      <div className="border-line border-t p-3">
        <Tooltip text="Expand sidebar" off={!narrow}>
          <button
            type="button"
            aria-expanded={!narrow}
            onClick={() => change({ narrowSidebar: !narrow })}
            className={`text-muted hover:bg-hover hover:text-ink flex min-h-10 w-full items-center gap-3 rounded-control text-small font-medium transition-colors ${narrow ? 'justify-center' : 'px-3'}`}
          >
            <Toggle className="size-4.5 shrink-0" aria-hidden />
            <span className={narrow ? 'sr-only' : ''}>{narrow ? 'Expand sidebar' : 'Collapse sidebar'}</span>
          </button>
        </Tooltip>
      </div>
    </aside>
  )
}
