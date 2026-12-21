import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Database } from 'lucide-react'
import { Link } from 'react-router'
import { APP_NAME, APP_TAGLINE, type IssueStats } from '@civiclens/shared'
import { Wordmark } from '@/components/Logo'
import { ButtonLink } from '@/components/ui/Button'
import { useTitle } from '@/hooks/useTitle'
import { LensRings } from '@/layouts/AuthLayout'
import { api } from '@/services/api'
import { useDisplay } from '@/store/display'
import { Journey } from './Journey'

/** Public figures, shown only when there are some. */
function PublicFigures() {
  const { data } = useQuery({ queryKey: ['open-data', 'statistics'], queryFn: () => api.get<IssueStats>('/open-data/statistics') })
  if (!data?.total) return null
  return (
    <p className="animate-page text-muted border-line mt-9 border-t pt-5 text-small">
      <strong className="text-ink font-semibold tabular-nums">{data.total}</strong> {data.total === 1 ? 'issue' : 'issues'} reported so far,{' '}
      <strong className="text-ink font-semibold tabular-nums">{data.resolved}</strong> resolved.
    </p>
  )
}

/** The first visit in a browser starts here; afterwards people come straight to the sign-in. */
export function WelcomePage() {
  useTitle('Welcome')
  const change = useDisplay((s) => s.change)
  const welcomed = () => change({ welcomed: true })
  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <main className="animate-page mx-auto flex w-full max-w-2xl flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-10 sm:px-10 lg:justify-between lg:py-12">
        <header aria-label={APP_NAME}>
          <Wordmark size={42} />
        </header>
        <div className="py-12 lg:py-10">
          <p className="text-primary-ink text-small font-semibold">{APP_TAGLINE}</p>
          <h1 className="text-display mt-3 font-bold">Report what needs fixing. Follow it until it is.</h1>
          <p className="text-ink-2 mt-5 max-w-lg text-[1.0625rem] leading-relaxed">
            {APP_NAME} takes civic issues in Ghana to the officials who are responsible for them, and shows everybody what happens next.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/register" onClick={welcomed}>
              Create Account
            </ButtonLink>
            <ButtonLink to="/login" variant="outline" onClick={welcomed}>
              Sign In
            </ButtonLink>
          </div>
          <Link to="/open-data" className="text-primary-ink group mt-6 inline-flex min-h-9 items-center gap-2 rounded-control text-small font-semibold">
            <Database className="size-4" aria-hidden />
            Explore open data without an account
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <PublicFigures />
        </div>
        <footer className="text-muted flex flex-wrap gap-x-5 gap-y-1 text-small">
          {[['/help', 'Help & Support'], ['/terms', 'Terms of Service'], ['/privacy-policy', 'Privacy Policy']].map(([to, label]) => (
            <Link key={to} to={to!} className="hover:text-ink rounded-sm py-1.5 underline-offset-4 hover:underline">
              {label}
            </Link>
          ))}
        </footer>
      </main>
      <aside className="relative flex items-center overflow-hidden bg-(--brand-deep) px-6 py-14 text-white sm:px-12 lg:px-14">
        <LensRings className="top-1/2 left-1/2 w-[150%] -translate-x-1/2 -translate-y-1/2" />
        <div className="relative mx-auto w-full max-w-sm">
          <h2 className="text-title mb-8 font-bold">What happens to a report</h2>
          <Journey onDark />
        </div>
      </aside>
    </div>
  )
}
