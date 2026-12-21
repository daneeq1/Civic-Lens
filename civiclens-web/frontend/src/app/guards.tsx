import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { ShieldAlert } from 'lucide-react'
import type { UserDto } from '@civiclens/shared'
import { ErrorDisplay, Message } from '@/components/ui/Feedback'
import { ButtonLink } from '@/components/ui/Button'
import { useSession, useUser } from '@/hooks/useSession'
import { useDisplay } from '@/store/display'
import { onboardingStep } from '@/store/onboarding'
import { useSessionEnd } from '@/store/sessionEnd'

/** While the session is being read, the launch screen still covers the page. */
const WAITING = null

/** Travels with the way to the sign-in. */
export interface SignInState {
  /** The page that was asked for. */
  from: string
  /** The server ended the session while that page was open. */
  expired: boolean
}

/** These guards only decide what to show. Every permission is enforced by the server. */
export function RequireUser() {
  const { data, isPending, error, refetch } = useSession()
  const { pathname, search } = useLocation()
  const { welcomed, change } = useDisplay()
  const end = useSessionEnd((s) => s.reason)
  const signedIn = !!data
  useEffect(() => {
    if (signedIn && !welcomed) change({ welcomed: true })
  }, [signedIn, welcomed, change])
  if (isPending) return WAITING
  if (error && !data) return <ErrorDisplay error={error} retry={() => void refetch()} />
  if (!data) {
    // After signing out by choice, the next person must not land where this one was.
    const state: SignInState | null = end === 'left' ? null : { from: pathname + search, expired: end === 'expired' }
    return <Navigate to={pathname === '/' && !welcomed ? '/welcome' : '/login'} replace state={state} />
  }
  if (pathname === '/' && onboardingStep(data.id) !== null) return <Navigate to="/onboarding" replace />
  return <Outlet />
}

export function GuestOnly() {
  const { data, isPending, error, refetch } = useSession()
  const state = useLocation().state as SignInState | null
  const forget = useSessionEnd((s) => s.set)
  useEffect(() => forget(null), [forget])
  if (isPending) return WAITING
  if (error && data === undefined) return <ErrorDisplay error={error} retry={() => void refetch()} />
  return data ? <Navigate to={state?.from ?? '/'} replace /> : <Outlet />
}

export function RequireRole({ allow }: { allow: (user: UserDto) => boolean }) {
  const user = useUser()
  if (allow(user)) return <Outlet />
  return (
    <Message
      level="h1"
      icon={ShieldAlert}
      title="You don't have access to this page"
      message="This page is for approved officials or administrators."
      action={<ButtonLink to="/">Go to Home</ButtonLink>}
    />
  )
}
