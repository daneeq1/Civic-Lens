import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import type { UserDto } from '@civiclens/shared'
import { ApiError } from '@/services/api'
import { useSessionEnd } from '@/store/sessionEnd'
import { toast } from '@/store/toasts'

export const SESSION_KEY = ['session'] as const

/** Signs a person in or out on this page, and drops everything the previous person saw. */
export function switchUser(user: UserDto | null, expired = false): void {
  // First the reason, because the guards read it as soon as the session changes.
  useSessionEnd.getState().set(user ? null : expired ? 'expired' : 'left')
  // The session query itself must stay: the guards are watching it.
  queryClient.setQueryData(SESSION_KEY, user)
  queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== SESSION_KEY[0] })
}

/** An expired session anywhere signs the whole page out, and the router shows the login. */
function checkSession(error: unknown): void {
  const session = queryClient.getQueryData(SESSION_KEY)
  if (!(error instanceof ApiError) || error.code !== 'UNAUTHORIZED' || session === null) return
  switchUser(null, !!session)
}

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: checkSession }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      checkSession(error)
      // Forms show their own errors beside the fields.
      if (!mutation.meta?.silent) toast.error(error)
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
    },
  },
})
