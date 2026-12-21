import { Plus } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { NAVIGATION, PROFILE, type NavItem } from '@/app/navigation'
import { useT } from '@/hooks/useSession'
import { useLabel } from './NavLinks'

const find = (to: string) => NAVIGATION.flatMap((g) => g.items).find((i) => i.to === to)!
const LEFT = [find('/'), find('/issues')]
const RIGHT = [find('/community'), PROFILE]

/** The four places and the green button of the original app, within reach of a thumb. */
export function BottomBar() {
  const label = useLabel()
  const report = useT()('report_issue')
  const link = (item: NavItem) => {
    const { icon: Icon } = item
    return (
      <li key={item.to} className="min-w-0 flex-1">
        <NavLink to={item.to} end={item.end ?? false} className="group text-muted aria-[current=page]:text-primary-ink flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-control text-[0.6875rem] font-medium focus-visible:-outline-offset-2 aria-[current=page]:font-semibold">
          <span className="group-aria-[current=page]:bg-primary-soft rounded-full px-3.5 py-0.75 transition-colors">
            <Icon className="size-5" aria-hidden />
          </span>
          <span className="max-w-full truncate">{label(item)}</span>
        </NavLink>
      </li>
    )
  }
  return (
    <nav aria-label="Main navigation" className="no-print border-line bg-surface fixed inset-x-0 bottom-0 z-40 border-t pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] lg:hidden">
      <ul className="mx-auto flex h-16 max-w-xl items-center px-1">
        {LEFT.map(link)}
        <li className="px-1.5">
          <Link to="/report" aria-label={report} className="bg-secondary text-on-secondary hover:bg-secondary-hover active:bg-secondary-active grid h-11 w-14 place-items-center rounded-full transition-colors">
            <Plus className="size-6" aria-hidden />
          </Link>
        </li>
        {RIGHT.map(link)}
      </ul>
    </nav>
  )
}
