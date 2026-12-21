import { BadgeCheck } from 'lucide-react'
import { initials } from '@civiclens/shared'
import { assetUrl } from '@/services/api'

export function Avatar({ name, photoUrl, verified, size = 40 }: { name: string; photoUrl?: string | null; verified?: boolean; size?: number }) {
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      {photoUrl ? (
        <img src={assetUrl(photoUrl)} alt="" width={size} height={size} className="bg-sunken size-full rounded-full object-cover" />
      ) : (
        <span aria-hidden className="bg-primary-soft text-primary-ink grid size-full place-items-center rounded-full font-semibold" style={{ fontSize: size * 0.36 }}>
          {initials(name)}
        </span>
      )}
      {verified && (
        <BadgeCheck role="img" aria-label="Verified" className="fill-primary text-surface absolute -right-1 -bottom-1" style={{ width: Math.max(16, size * 0.4), height: Math.max(16, size * 0.4) }} />
      )}
    </span>
  )
}
