import { ArrowRight, Hourglass, Landmark, Siren } from 'lucide-react'
import { Link } from 'react-router'
import { AGENCY_INFO, ROLE_LABELS, agencyOfRole, canActAsOfficial, isOfficialRole, type UserDto } from '@civiclens/shared'
import { Notice } from '@/components/ui/Notice'

function areaOf(user: UserDto): string {
  const area = { mp: user.constituency, regional_minister: user.region, local_assembly: user.district }[user.role as string]
  if (user.role === 'cabinet_minister') return `Ministry of ${user.ministry}`
  return area ?? 'All regions'
}

/** Officers read confidential reports only; they have no powers over public issues. */
function OfficerBanner({ user }: { user: UserDto }) {
  const agency = agencyOfRole(user.role)
  if (!agency) return null
  if (!user.officialApproved) {
    return (
      <Notice tone="warning" icon={Hourglass} className="mb-6">
        Your account as {ROLE_LABELS[user.role]} is waiting for approval. Until then you can use CivicLens like every citizen.
      </Notice>
    )
  }
  return (
    <Link to="/agency-reports" className="card lift group mb-6 flex items-center gap-4 p-4">
      <span className="bg-primary text-on-primary grid size-11 shrink-0 place-items-center rounded-control">
        <Siren className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{user.rank ?? ROLE_LABELS[user.role]}</span>
        <span className="text-muted block truncate text-small">{AGENCY_INFO[agency].name}</span>
      </span>
      <span className="text-primary-ink flex items-center gap-2 text-small font-semibold">
        Agency reports
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  )
}

export function OfficialBanner({ user }: { user: UserDto }) {
  if (agencyOfRole(user.role)) return <OfficerBanner user={user} />
  if (!isOfficialRole(user.role)) return null
  if (!canActAsOfficial(user)) {
    return (
      <Notice tone="warning" icon={Hourglass} className="mb-6">
        Your account as {ROLE_LABELS[user.role]} is waiting for approval. Until then you can use CivicLens like every citizen.
      </Notice>
    )
  }
  const to = user.role === 'admin' ? '/admin' : '/issues?scope=assigned'
  return (
    <Link to={to} className="card lift group mb-6 flex items-center gap-4 p-4">
      <span className="bg-secondary text-on-secondary grid size-11 shrink-0 place-items-center rounded-control">
        <Landmark className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{user.assemblyRole ?? ROLE_LABELS[user.role]}</span>
        <span className="text-muted block truncate text-small">{areaOf(user)}</span>
      </span>
      <span className="text-primary-ink flex items-center gap-2 text-small font-semibold">
        {user.role === 'admin' ? 'Administration' : 'View issues'}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  )
}
