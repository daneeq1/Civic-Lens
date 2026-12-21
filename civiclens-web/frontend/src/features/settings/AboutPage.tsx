import { ChevronRight, CircleHelp, Database, FileText, ScrollText, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { APP_NAME, APP_TAGLINE, APP_VERSION } from '@civiclens/shared'
import { Logo } from '@/components/Logo'
import { SettingsPage } from './SettingsLayout'

const LINKS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/help', label: 'Help & Support', icon: CircleHelp },
  { to: '/terms', label: 'Terms of Service', icon: ScrollText },
  { to: '/privacy-policy', label: 'Privacy Policy', icon: FileText },
  { to: '/open-data', label: 'Open Data Portal', icon: Database },
]

export function AboutPage() {
  return (
    <SettingsPage title={`About ${APP_NAME}`} subtitle={APP_TAGLINE}>
      <section aria-label={APP_NAME} className="card mb-6 flex flex-col gap-5 overflow-hidden p-6 sm:flex-row sm:items-center sm:gap-10 sm:p-8">
        <span className="lens text-primary m-6 w-fit rounded-full">
          <Logo size={76} />
        </span>
        <div>
          <p>CivicLens is a civic engagement platform that bridges the gap between citizens and local government.</p>
          <p className="text-muted mt-3 text-small">Version {APP_VERSION}</p>
          <p className="text-muted text-small">© 2026 VeritasDan IT Consult</p>
        </div>
      </section>
      <ul className="card rows overflow-hidden">
        {LINKS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link to={to} className="hover:bg-hover flex min-h-13 items-center gap-3 px-5 text-small font-medium transition-colors focus-visible:-outline-offset-2">
              <Icon className="text-muted size-4.5" aria-hidden />
              <span className="flex-1">{label}</span>
              <ChevronRight className="text-muted size-4.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </SettingsPage>
  )
}
