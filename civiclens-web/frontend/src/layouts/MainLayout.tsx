import { Suspense } from 'react'
import { Link, Outlet, useNavigation } from 'react-router'
import { APP_NAME } from '@civiclens/shared'
import { Wordmark } from '@/components/Logo'
import { ButtonLink } from '@/components/ui/Button'
import { DetailSkeleton } from '@/components/ui/Skeleton'
import { useSession } from '@/hooks/useSession'
import { useDisplay } from '@/store/display'
import { BottomBar } from './shell/BottomBar'
import { Sidebar } from './shell/Sidebar'
import { TopBar } from './shell/TopBar'

/** Open data, help and the legal pages can be read without an account. */
function GuestBar() {
  return (
    <header className="no-print bg-page border-line sticky top-0 z-30 border-b pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6 lg:px-8">
        <Link to="/welcome" aria-label={APP_NAME} className="mr-auto rounded-control">
          <Wordmark />
        </Link>
        <ButtonLink to="/login" variant="ghost" size="sm">
          Sign In
        </ButtonLink>
        <ButtonLink to="/register" size="sm" className="max-sm:hidden">
          Create Account
        </ButtonLink>
      </div>
    </header>
  )
}

export function MainLayout() {
  const { data: user } = useSession()
  const narrow = useDisplay((s) => s.narrowSidebar)
  const busy = useNavigation().state === 'loading'
  return (
    <>
      <a href="#content" className="bg-inverse text-on-inverse fixed top-[calc(0.5rem+env(safe-area-inset-top))] left-[calc(0.5rem+env(safe-area-inset-left))] z-[3000] -translate-y-20 rounded-control px-4 py-3 font-semibold focus:translate-y-0">
        Skip to content
      </a>
      {busy && <div aria-hidden className="bg-primary animate-grow fixed inset-x-0 top-[env(safe-area-inset-top)] z-[3000] h-0.5" />}
      {user && <Sidebar user={user} />}
      <div className={user ? `pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0 print:pl-0 ${narrow ? 'lg:pl-19' : 'lg:pl-64'}` : ''}>
        {user ? <TopBar user={user} /> : <GuestBar />}
        <main id="content" tabIndex={-1} className="outline-none">
          <Suspense fallback={<DetailSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      {user && <BottomBar />}
    </>
  )
}
