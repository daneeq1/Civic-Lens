import type { ReactNode } from 'react'

const Bone = ({ className = '' }: { className?: string }) => <span className={`bg-neutral-soft block rounded-md ${className}`} />

/** Read out once as "Loading"; the shapes stand where the content will be, so nothing jumps. */
function Skeleton({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={className}>
      <div aria-hidden className="animate-shimmer contents">
        {children}
      </div>
    </div>
  )
}
const times = (n: number, shape: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => shape(i))

export const ListSkeleton = ({ rows = 4 }: { rows?: number }) => (
  <Skeleton className="card rows">
    {times(rows, (i) => (
      <div key={i} className="animate-shimmer flex items-center gap-3 p-4">
        <Bone className="size-10 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Bone className={`h-3.5 ${i % 2 ? 'w-1/2' : 'w-2/3'}`} />
          <Bone className="h-3 w-1/3" />
        </div>
      </div>
    ))}
  </Skeleton>
)

export const CardSkeleton = ({ cards = 4, columns = 'md:grid-cols-2' }: { cards?: number; columns?: string }) => (
  <Skeleton className={`grid grid-cols-1 gap-4 ${columns}`}>
    {times(cards, (i) => (
      <div key={i} className="card animate-shimmer space-y-3 p-5">
        <Bone className="h-3 w-1/4" />
        <Bone className="h-4.5 w-4/5" />
        <Bone className="h-3 w-full" />
        <Bone className="h-3 w-2/3" />
        <Bone className="mt-5 h-1.5 w-full rounded-full" />
      </div>
    ))}
  </Skeleton>
)

export const DetailSkeleton = () => (
  <Skeleton className="card p-5 sm:p-7">
    <div className="animate-shimmer space-y-4">
      <Bone className="h-3.5 w-32" />
      <Bone className="h-7 w-3/4" />
      <Bone className="h-3.5 w-1/3" />
      <Bone className="mt-8 h-3.5 w-full" />
      <Bone className="h-3.5 w-full" />
      <Bone className="h-3.5 w-1/2" />
    </div>
  </Skeleton>
)
