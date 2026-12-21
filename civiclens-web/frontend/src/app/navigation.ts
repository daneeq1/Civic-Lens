import {
  BookOpenCheck, Building2, BriefcaseBusiness, ChartColumn, CircleHelp, ClipboardList, Database, House, IdCard, LayoutDashboard, List, Map, MessagesSquare,
  ScrollText, Settings, ShieldCheck, Siren, UserRound, Users, UsersRound, type LucideIcon,
} from 'lucide-react'
import { canViewAnalytics, type TranslationKey, type UserDto } from '@civiclens/shared'
import { handlesReports } from '@/features/agency/meta'
import { isStaff } from '@/hooks/access'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Where the original app has a translation. */
  key?: TranslationKey
  /** Active only on this address, not on the ones below it. */
  end?: boolean
  /** Extra words for the search. */
  words?: string
  allow?: (user: UserDto) => boolean
}
export interface NavGroup {
  title: string
  items: NavItem[]
}

const isAdmin = (user: UserDto) => user.role === 'admin'

/** The one list behind the sidebar, the menu on phones, and the search. The server checks every permission again. */
export const NAVIGATION: NavGroup[] = [
  {
    title: 'Report and follow',
    items: [
      { to: '/', label: 'Home', key: 'home', icon: House, end: true, words: 'dashboard start' },
      { to: '/issues', label: 'Issues', key: 'issues', icon: List, words: 'reports my issues' },
      { to: '/map', label: 'Issue Map', icon: Map, words: 'location places' },
      { to: '/services', label: 'Service Tracking', icon: BriefcaseBusiness, words: 'requests permits certificates' },
      { to: '/confidential-reports', label: 'Confidential Reports', icon: ShieldCheck, words: 'police immigration complaint crime' },
    ],
  },
  {
    title: 'Take part',
    items: [
      { to: '/community', label: 'Community', key: 'community', icon: Users, words: 'trending recent' },
      { to: '/forums', label: 'Community Forums', icon: MessagesSquare, words: 'topics discussions' },
      { to: '/civic', label: 'Civic Hub', icon: BookOpenCheck, words: 'learn quiz points badges challenges leaderboard' },
    ],
  },
  {
    title: 'Understand',
    items: [
      { to: '/open-data', label: 'Open Data Portal', icon: Database, words: 'datasets download api' },
      { to: '/analytics', label: 'Analytics', icon: ChartColumn, words: 'figures trends export', allow: canViewAnalytics },
    ],
  },
  {
    title: 'Police & Immigration',
    items: [{ to: '/agency-reports', label: 'Agency Reports', icon: Siren, words: 'police immigration confidential queue', allow: handlesReports }],
  },
  {
    title: 'Administration',
    items: [
      { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true, words: 'administration', allow: isAdmin },
      { to: '/admin/users', label: 'Users', icon: UsersRound, words: 'accounts approve suspend', allow: isAdmin },
      { to: '/admin/verifications', label: 'Verifications', icon: IdCard, words: 'identity ghana card', allow: isAdmin },
      { to: '/admin/requests', label: 'Service Requests', icon: ClipboardList, words: 'process', allow: isStaff },
      { to: '/admin/agency-places', label: 'Stations & Offices', icon: Building2, words: 'police stations immigration offices border checkpoints', allow: isAdmin },
      { to: '/admin/audit', label: 'Audit Log', icon: ScrollText, words: 'events security', allow: isAdmin },
    ],
  },
]
/** Below the groups, for everybody. */
export const FOOTER: NavItem[] = [
  { to: '/settings', label: 'Settings', key: 'settings', icon: Settings, words: 'language theme dark password notifications privacy' },
  { to: '/help', label: 'Help & Support', icon: CircleHelp, words: 'questions answers' },
]
export const PROFILE: NavItem = { to: '/profile', label: 'Profile', key: 'profile', icon: UserRound, words: 'account' }

export function navigationFor(user: UserDto): NavGroup[] {
  return NAVIGATION.map((group) => ({ ...group, items: group.items.filter((i) => !i.allow || i.allow(user)) })).filter((g) => g.items.length > 0)
}

export interface Crumb {
  label: string
  to?: string
}
const PARENTS: [RegExp, Crumb[]][] = [
  [/^\/issues\/.+/, [{ label: 'Issues', to: '/issues' }, { label: 'Issue details' }]],
  [/^\/report$/, [{ label: 'Submit a report' }]],
  [/^\/report\/local$/, [{ label: 'Submit a report', to: '/report' }, { label: 'Local issue' }]],
  [/^\/report\/police$/, [{ label: 'Submit a report', to: '/report' }, { label: 'Police' }]],
  [/^\/report\/immigration$/, [{ label: 'Submit a report', to: '/report' }, { label: 'Immigration' }]],
  [/^\/confidential-reports\/.+/, [{ label: 'Confidential Reports', to: '/confidential-reports' }, { label: 'Report' }]],
  [/^\/forums\/.+/, [{ label: 'Community Forums', to: '/forums' }, { label: 'Discussion' }]],
  [/^\/civic\/learn\/.+/, [{ label: 'Civic Hub', to: '/civic?tab=learn' }, { label: 'Lesson' }]],
  [/^\/notifications$/, [{ label: 'Notifications' }]],
  [/^\/profile$/, [{ label: 'Profile' }]],
  [/^\/settings\/account$/, [{ label: 'Settings', to: '/settings' }, { label: 'Account' }]],
  [/^\/settings\/appearance$/, [{ label: 'Settings', to: '/settings' }, { label: 'Appearance' }]],
  [/^\/settings\/notifications$/, [{ label: 'Settings', to: '/settings' }, { label: 'Notifications' }]],
  [/^\/settings\/security$/, [{ label: 'Settings', to: '/settings' }, { label: 'Security' }]],
  [/^\/settings\/about$/, [{ label: 'Settings', to: '/settings' }, { label: 'About' }]],
  [/^\/privacy$/, [{ label: 'Settings', to: '/settings' }, { label: 'Data privacy' }]],
  [/^\/verification$/, [{ label: 'Settings', to: '/settings' }, { label: 'Identity verification' }]],
  [/^\/activity$/, [{ label: 'Settings', to: '/settings' }, { label: 'Activity log' }]],
  [/^\/terms$/, [{ label: 'Terms of Service' }]],
  [/^\/privacy-policy$/, [{ label: 'Privacy Policy' }]],
]

/** Where a page lies, for the line at the top. */
export function crumbsFor(pathname: string): Crumb[] {
  if (pathname === '/') return [{ label: 'Home' }]
  const special = PARENTS.find(([pattern]) => pattern.test(pathname))?.[1]
  if (special) return special
  for (const group of NAVIGATION) {
    const item = group.items.find((i) => i.to === pathname)
    if (item) return [{ label: group.title }, { label: item.label }]
  }
  const footer = FOOTER.find((i) => i.to === pathname)
  return footer ? [{ label: footer.label }] : []
}
