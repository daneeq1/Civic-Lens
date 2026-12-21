import { APP_NAME } from '@civiclens/shared'

/** The coat of arms from the original app, on white in both themes. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span className="ring-line grid shrink-0 place-items-center rounded-full bg-white ring-1" style={{ width: size, height: size, padding: size * 0.1 }}>
      <img src="/coat-of-arms.webp" alt="" className="size-full object-contain" width={size} height={size} />
    </span>
  )
}

export const Wordmark = ({ size = 36 }: { size?: number }) => (
  <span className="flex items-center gap-2.5">
    <Logo size={size} />
    <span className="text-[1.0625rem] font-bold tracking-tight">{APP_NAME}</span>
  </span>
)
