import {
  BadgeCheck, Bell, BookOpenCheck, BriefcaseBusiness, ChevronRight, CircleHelp, ClipboardList, Database, FileText, History, Hourglass, IdCard, Info, LogOut,
  MessagesSquare, Pencil, Settings, ShieldCheck, type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ROLE_LABELS, formatDate, isOfficialRole, type UserDto } from '@civiclens/shared'
import { Avatar } from '@/components/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Page, Section } from '@/components/ui/Layout'
import { useIssues } from '@/features/issues/api'
import { useT, useUser } from '@/hooks/useSession'
import { SignOutDialog } from '@/layouts/shell/AccountMenu'

function Identity({ user }: { user: UserDto }) {
  const place = [user.constituency ?? user.district, user.region].filter(Boolean).join(', ')
  return (
    <section aria-label="Your details" className="card mb-9 overflow-hidden">
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-7">
        <Avatar name={user.displayName} photoUrl={user.photoUrl} verified={user.isVerified} size={84} />
        <div className="min-w-0 flex-1">
          <h2 className="text-title font-bold break-words">{user.displayName}</h2>
          <p className="text-muted break-all">{user.email}</p>
          <p className="text-muted text-small">{[user.phoneNumber, place, `Member since ${formatDate(user.createdAt)}`].filter(Boolean).join(' · ')}</p>
          <p className="mt-3 flex flex-wrap gap-2">
            <Badge tone="info">{user.assemblyRole ?? ROLE_LABELS[user.role]}</Badge>
            {user.isVerified && (
              <Badge tone="success" icon={BadgeCheck}>
                Verified
              </Badge>
            )}
            {isOfficialRole(user.role) && !user.officialApproved && (
              <Badge tone="warning" icon={Hourglass}>
                Waiting for approval
              </Badge>
            )}
          </p>
        </div>
        <ButtonLink to="/settings/account" variant="outline" size="sm" icon={Pencil} className="self-start">
          Edit Profile
        </ButtonLink>
      </div>
      <Reports />
    </section>
  )
}

function Reports() {
  // Only the totals are needed, so one row each is enough.
  const all = useIssues({ scope: 'mine', limit: 1 })
  const resolved = useIssues({ scope: 'mine', status: 'resolved', limit: 1 })
  const pending = useIssues({ scope: 'mine', status: 'submitted,acknowledged,in_progress', limit: 1 })
  const stats = [
    { label: 'Reported', query: all, to: '/issues' },
    { label: 'Pending', query: pending, to: '/issues?status=submitted,acknowledged,in_progress' },
    { label: 'Resolved', query: resolved, to: '/issues?status=resolved' },
  ]
  return (
    <ul aria-label="Your reports" className="border-line divide-line grid grid-cols-3 divide-x border-t">
      {stats.map(({ label, query, to }) => (
        <li key={label}>
          <Link to={to} className="hover:bg-hover block px-4 py-4 transition-colors focus-visible:-outline-offset-2 sm:px-7">
            <span className="block text-figure font-bold tabular-nums">{query.data?.meta.total ?? '–'}</span>
            <span className="text-muted text-caption">{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

interface Item {
  to: string
  label: string
  icon: LucideIcon
}
const row = 'flex min-h-13 w-full items-center gap-3 px-4 text-left text-small font-medium transition-colors hover:bg-hover focus-visible:-outline-offset-2'
const LinkList = ({ title, items }: { title: string; items: Item[] }) => (
  <Section title={title}>
    <ul className="card rows overflow-hidden">
      {items.map(({ to, label, icon: Icon }) => (
        <li key={to}>
          <Link to={to} className={row}>
            <Icon className="text-muted size-4.5" aria-hidden />
            <span className="flex-1">{label}</span>
            <ChevronRight className="text-muted size-4.5" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  </Section>
)

export function ProfilePage() {
  const t = useT()
  const user = useUser()
  const [leaving, setLeaving] = useState(false)
  const activity: Item[] = [
    { to: '/issues', label: t('my_issues'), icon: ClipboardList },
    { to: '/services', label: 'Service Tracking', icon: BriefcaseBusiness },
    { to: '/civic', label: 'Points and badges', icon: BookOpenCheck },
    { to: '/forums', label: 'Community Forums', icon: MessagesSquare },
    { to: '/notifications', label: t('notifications'), icon: Bell },
    { to: '/activity', label: 'Activity History', icon: History },
  ]
  const account: Item[] = [
    { to: '/settings', label: t('settings'), icon: Settings },
    { to: '/verification', label: 'Identity Verification', icon: IdCard },
    { to: '/privacy', label: t('data_privacy'), icon: ShieldCheck },
    { to: '/open-data', label: 'Open Data Portal', icon: Database },
    { to: '/help', label: 'Help & Support', icon: CircleHelp },
    { to: '/privacy-policy', label: 'Privacy Policy', icon: FileText },
    { to: '/settings/about', label: 'About CivicLens', icon: Info },
  ]
  return (
    <Page title={t('profile')}>
      <Identity user={user} />
      <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
        <LinkList title="What you do here" items={activity} />
        <LinkList title="Your account" items={account} />
      </div>
      <Button variant="outline" icon={LogOut} onClick={() => setLeaving(true)}>
        Sign Out
      </Button>
      {leaving && <SignOutDialog onClose={() => setLeaving(false)} />}
    </Page>
  )
}
