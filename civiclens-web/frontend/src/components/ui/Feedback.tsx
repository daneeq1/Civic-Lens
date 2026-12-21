import { CloudOff, Inbox, RefreshCw, ServerCrash, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { ApiError, errorMessage } from '@/services/api'
import { Button } from './Button'
import { ListSkeleton } from './Skeleton'

/** An icon seen through the lens of CivicLens, a title, one sentence, and the next step. */
export function Message({
  title, message, icon: Icon, action, tone = 'text-primary', role, level: Heading = 'h2',
}: { title: string; message?: ReactNode; icon: LucideIcon; action?: ReactNode; tone?: string; role?: 'alert'; level?: 'h1' | 'h2' }) {
  return (
    <div role={role} className="animate-rise grid place-items-center overflow-hidden px-6 py-12 text-center">
      <span className={`lens bg-surface border-line m-8 grid size-18 place-items-center rounded-full border ${tone}`}>
        <Icon className="size-7" strokeWidth={1.75} aria-hidden />
      </span>
      <Heading className="text-section font-semibold">{title}</Heading>
      {message && <p className="text-muted mt-1.5 max-w-sm text-small">{message}</p>}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}

export const EmptyState = ({ icon = Inbox, ...props }: { title: string; message?: string; icon?: LucideIcon; action?: ReactNode }) => <Message icon={icon} {...props} />

const SERVER_ERROR = 500
function explain(error: unknown): { icon: LucideIcon; title: string; message: string } {
  if (error instanceof ApiError && error.status === 0) return { icon: CloudOff, title: 'CivicLens cannot be reached', message: errorMessage(error) }
  if (error instanceof ApiError && error.status >= SERVER_ERROR)
    return { icon: ServerCrash, title: 'The service is not available right now', message: 'Nothing you entered is lost. Please try again in a few minutes.' }
  return { icon: TriangleAlert, title: 'This could not be loaded', message: errorMessage(error) }
}

export function ErrorDisplay({ error, retry }: { error: unknown; retry?: () => void }) {
  return (
    <Message
      role="alert"
      tone="text-danger"
      {...explain(error)}
      action={
        retry && (
          <Button variant="outline" icon={RefreshCw} onClick={retry}>
            Retry
          </Button>
        )
      }
    />
  )
}

/** One place for the loading and error states of everything that comes from the API. */
export function QueryView<T>({ query, skeleton, children }: { query: UseQueryResult<T>; skeleton?: ReactNode; children: (data: T) => ReactNode }) {
  if (query.data !== undefined) return children(query.data)
  if (query.isError) return <ErrorDisplay error={query.error} retry={() => void query.refetch()} />
  return skeleton ?? <ListSkeleton />
}
