import { Check, LogOut, Monitor, Moon, Settings, Sun, UserRound, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ROLE_LABELS, type UserDto } from '@civiclens/shared'
import { Avatar } from '@/components/Avatar'
import { Menu, menuItem } from '@/components/ui/Menu'
import { Confirm } from '@/components/ui/Modal'
import { useLogout, useT } from '@/hooks/useSession'
import { useDisplay, type Theme } from '@/store/display'

const THEMES: { value: Theme; label: string; icon: LucideIcon }[] = [
  { value: 'system', label: 'Same as this device', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
]

export function SignOutDialog({ onClose }: { onClose: () => void }) {
  const logout = useLogout()
  return <Confirm title="Sign Out" text="Are you sure you want to sign out?" action="Sign Out" loading={logout.isPending} onClose={onClose} onConfirm={() => logout.mutate()} />
}

export function AccountMenu({ user }: { user: UserDto }) {
  const t = useT()
  const { theme, change } = useDisplay()
  const [leaving, setLeaving] = useState(false)
  return (
    <>
      <Menu label="Account" triggerClass="grid size-10 place-items-center rounded-full" trigger={<Avatar name={user.displayName} photoUrl={user.photoUrl} size={34} />}>
        <div role="none" className="px-3 pt-2 pb-3">
          <p className="truncate text-small font-semibold">{user.displayName}</p>
          <p className="text-muted truncate text-caption">{user.assemblyRole ?? ROLE_LABELS[user.role]}</p>
        </div>
        <div role="none" className="border-line space-y-0.5 border-t py-1.5">
          <Link role="menuitem" to="/profile" className={menuItem}>
            <UserRound className="text-muted size-4.5" aria-hidden /> {t('profile')}
          </Link>
          <Link role="menuitem" to="/settings" className={menuItem}>
            <Settings className="text-muted size-4.5" aria-hidden /> {t('settings')}
          </Link>
        </div>
        <div role="group" aria-label="Theme" className="border-line space-y-0.5 border-t py-1.5">
          <p aria-hidden className="text-muted px-3 pt-1 pb-0.5 text-label font-semibold">
            Theme
          </p>
          {THEMES.map(({ value, label, icon: Icon }) => (
            <button key={value} type="button" role="menuitemradio" aria-checked={theme === value} onClick={() => change({ theme: value })} className={menuItem}>
              <Icon className="text-muted size-4.5" aria-hidden /> <span className="flex-1">{label}</span>
              {theme === value && <Check className="text-primary size-4" aria-hidden />}
            </button>
          ))}
        </div>
        <div role="none" className="border-line border-t pt-1.5">
          <button
            type="button"
            role="menuitem"
            className={menuItem}
            onClick={() => setLeaving(true)}
          >
            <LogOut className="text-muted size-4.5" aria-hidden /> Sign Out
          </button>
        </div>
      </Menu>
      {leaving && <SignOutDialog onClose={() => setLeaving(false)} />}
    </>
  )
}
