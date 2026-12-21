import { NavLink } from 'react-router'
import type { UserDto } from '@civiclens/shared'
import { FOOTER, navigationFor, PROFILE, type NavItem } from '@/app/navigation'
import { Tooltip } from '@/components/ui/Tooltip'
import { useT } from '@/hooks/useSession'

interface LinksProps {
  user: UserDto
  /** Icons only; the names appear beside them. */
  narrow?: boolean
  /** Closes the menu on phones. */
  onOpen?: () => void
}

export function useLabel() {
  const t = useT()
  return (item: NavItem) => (item.key ? t(item.key) : item.label)
}

export function NavEntry({ item, narrow = false, onOpen }: { item: NavItem; narrow?: boolean; onOpen?: (() => void) | undefined }) {
  const label = useLabel()(item)
  const { icon: Icon } = item
  return (
    <li>
      <Tooltip text={label} off={!narrow}>
        <NavLink
          to={item.to}
          end={item.end ?? false}
          {...(onOpen && { onClick: onOpen })}
          className={`group text-ink-2 hover:bg-hover hover:text-ink aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-ink flex min-h-10 items-center gap-3 rounded-control text-small font-medium transition-colors focus-visible:-outline-offset-2 aria-[current=page]:font-semibold ${narrow ? 'justify-center' : 'px-3'}`}
        >
          <Icon className="text-muted group-hover:text-ink group-aria-[current=page]:text-primary size-4.5 shrink-0 transition-colors" aria-hidden />
          <span className={narrow ? 'sr-only' : 'truncate'}>{label}</span>
        </NavLink>
      </Tooltip>
    </li>
  )
}

/** Only what this person may open is listed. */
export function NavLinks({ user, narrow = false, onOpen }: LinksProps) {
  return (
    <div className="flex-1 space-y-5">
      {navigationFor(user).map(({ title, items }) => (
        <section key={title} aria-label={title}>
          {narrow ? <hr className="border-line mx-2 mb-2" /> : <p className="text-muted mb-1 px-3 text-label font-semibold">{title}</p>}
          <ul className="space-y-0.5">
            {items.map((item) => (
              <NavEntry key={item.to} item={item} narrow={narrow} onOpen={onOpen} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export const FooterLinks = ({ narrow, onOpen, profile = false }: Omit<LinksProps, 'user'> & { profile?: boolean }) => (
  <ul className="space-y-0.5">
    {[...(profile ? [PROFILE] : []), ...FOOTER].map((item) => (
      <NavEntry key={item.to} item={item} narrow={narrow ?? false} onOpen={onOpen} />
    ))}
  </ul>
)
