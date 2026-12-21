import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { APP_NAME, APP_TAGLINE } from '@civiclens/shared'
import { Wordmark } from '@/components/Logo'
import { Journey } from '@/features/auth/Journey'
import { useTitle } from '@/hooks/useTitle'

/** Large rings of a lens, cut off by the edge. Decoration only. */
export const LensRings = ({ className = '' }: { className?: string }) => (
  <span aria-hidden className={`pointer-events-none absolute aspect-square ${className}`}>
    {[0, 13, 26, 38].map((inset, i) => (
      <span key={inset} className="absolute rounded-full border border-white" style={{ inset: `${inset}%`, opacity: 0.07 + i * 0.045 }} />
    ))}
  </span>
)

/** The brand beside every form before the sign-in. On phones the form comes first and this is left out. */
function BrandPanel() {
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col justify-between overflow-hidden bg-(--brand-deep) p-10 text-white lg:flex xl:p-14">
      <LensRings className="-right-[38%] -bottom-[22%] w-[110%]" />
      <Link to="/welcome" aria-label={APP_NAME} className="relative self-start rounded-control focus-visible:outline-white">
        <Wordmark size={42} />
      </Link>
      <div className="relative max-w-md py-8">
        <p className="text-display mb-9 font-bold text-balance">Follow every report until it is resolved.</p>
        <Journey onDark />
      </div>
      <p className="relative text-small text-white/80">{APP_TAGLINE}</p>
    </aside>
  )
}

interface AuthPageProps {
  title: string
  intro?: string
  /** Back to the sign-in, for pages that come after it. */
  back?: boolean
  width?: 'form' | 'wide'
  children: ReactNode
}
export function AuthPage({ title, intro, back = false, width = 'form', children }: AuthPageProps) {
  useTitle(title)
  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <BrandPanel />
      <main className={`animate-page mx-auto flex w-full flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-8 lg:justify-center lg:py-12 ${width === 'wide' ? 'max-w-2xl' : 'max-w-md'}`}>
        <Link to="/welcome" aria-label={APP_NAME} className="mb-8 self-start rounded-control lg:hidden">
          <Wordmark />
        </Link>
        {back && (
          <Link to="/login" className="text-muted hover:text-ink mb-4 -ml-1 inline-flex min-h-9 items-center gap-1.5 self-start rounded-control px-1 text-small font-medium">
            <ArrowLeft className="size-4" aria-hidden />
            Back to sign in
          </Link>
        )}
        <h1 className="text-title font-bold">{title}</h1>
        {intro && <p className="text-muted mt-1.5">{intro}</p>}
        <div className="mt-7">{children}</div>
      </main>
    </div>
  )
}
