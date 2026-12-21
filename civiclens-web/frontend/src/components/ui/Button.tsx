import { LoaderCircle, type LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Link, type LinkProps } from 'react-router'

/** One "primary" per view. "secondary" is the green of taking part: reporting, approving, resolving. */
const VARIANTS = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active',
  secondary: 'bg-secondary text-on-secondary hover:bg-secondary-hover active:bg-secondary-active',
  tertiary: 'bg-primary-soft text-primary-ink hover:bg-primary hover:text-on-primary active:bg-primary-active active:text-on-primary',
  outline: 'border border-control/60 bg-surface text-ink hover:border-control hover:bg-hover active:bg-sunken',
  ghost: 'text-primary-ink hover:bg-hover active:bg-sunken',
  danger: 'bg-danger text-on-danger hover:bg-danger-hover active:bg-danger-active',
} as const
const SIZES = { md: 'min-h-11 px-4.5 text-body', sm: 'min-h-9 px-3 text-small' } as const

interface Look {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
  icon?: LucideIcon
}
const look = ({ variant = 'primary', size = 'md' }: Look, className = '') =>
  `inline-flex items-center justify-center gap-2 rounded-control font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-55 aria-disabled:cursor-default aria-disabled:opacity-55 ${VARIANTS[variant]} ${SIZES[size]} ${className}`
const iconSize = (size: Look['size']) => `shrink-0 ${size === 'sm' ? 'size-4' : 'size-4.5'}`

/** While busy, or with "aria-disabled", the button does nothing but keeps the keyboard focus. */
export function Button({
  variant, size, icon: Icon, loading = false, className, children, type = 'button', onClick, 'aria-disabled': inactive, ...props
}: Look & { loading?: boolean } & ComponentProps<'button'>) {
  const off = loading || inactive === true
  return (
    <button
      type={type}
      aria-disabled={off || undefined}
      aria-busy={loading || undefined}
      className={look({ variant, size }, className)}
      onClick={(event) => (off ? event.preventDefault() : onClick?.(event))}
      {...props}
    >
      {loading ? <LoaderCircle className={`animate-spin ${iconSize(size)}`} aria-hidden /> : Icon && <Icon className={iconSize(size)} aria-hidden />}
      {children}
    </button>
  )
}

export function ButtonLink({ variant, size, icon: Icon, className, children, ...props }: Look & LinkProps & { className?: string }) {
  return (
    <Link className={look({ variant, size }, className)} {...props}>
      {Icon && <Icon className={iconSize(size)} aria-hidden />}
      {children}
    </Link>
  )
}

/** For addresses outside the app. */
export function ButtonAnchor({ variant, size, icon: Icon, className, children, ...props }: Look & ComponentProps<'a'>) {
  return (
    <a className={look({ variant, size }, className)} {...props}>
      {Icon && <Icon className={iconSize(size)} aria-hidden />}
      {children}
    </a>
  )
}

export const iconButton =
  'relative grid size-10 shrink-0 place-items-center rounded-control text-ink-2 transition-colors hover:bg-hover hover:text-ink active:bg-sunken aria-disabled:cursor-default aria-disabled:opacity-50'

export function IconButton({ icon: Icon, label, className = '', onClick, 'aria-disabled': off, ...props }: { icon: LucideIcon; label: string } & ComponentProps<'button'>) {
  return (
    <button type="button" aria-label={label} title={label} aria-disabled={off === true || undefined} onClick={off === true ? undefined : onClick} className={`${iconButton} ${className}`} {...props}>
      <Icon className="size-4.5" aria-hidden />
    </button>
  )
}
