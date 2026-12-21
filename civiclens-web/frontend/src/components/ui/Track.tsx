/**
 * The mark of CivicLens: how far something has come, in as many segments as there are steps.
 * The same track is used for issues, service requests and the pages that explain them.
 */
export function Track({ steps, current, tone = 'bg-primary', className = '' }: { steps: number; current: number; tone?: string; className?: string }) {
  return (
    <span aria-hidden className={`flex gap-1 ${className}`}>
      {Array.from({ length: steps }, (_, i) => (
        <span key={i} className="bg-neutral-soft h-1.5 flex-1 overflow-hidden rounded-full">
          {i <= current && <span className={`animate-grow block h-full rounded-full ${tone}`} style={{ animationDelay: `${i * 90}ms` }} />}
        </span>
      ))}
    </span>
  )
}

export function Progress({ value, label, color = 'var(--color-primary)' }: { value: number; label: string; color?: string | undefined }) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="bg-neutral-soft h-2 overflow-hidden rounded-full">
      <div className="h-full w-full origin-left rounded-full transition-transform duration-500 ease-out-expo" style={{ transform: `scaleX(${percent / 100})`, background: color }} />
    </div>
  )
}
