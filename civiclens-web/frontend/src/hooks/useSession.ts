import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { translate, type TranslationKey, type UserDto } from '@civiclens/shared'
import { SESSION_KEY, switchUser } from '@/app/queryClient'
import { api } from '@/services/api'

export const useSession = () =>
  useQuery({ queryKey: SESSION_KEY, queryFn: () => api.get<UserDto | null>('/auth/session'), staleTime: 5 * 60_000 })

/** For pages behind the login, where a user is always present. */
export function useUser(): UserDto {
  const { data } = useSession()
  if (!data) throw new Error('useUser needs a signed-in user')
  return data
}

export function useSetUser() {
  const client = useQueryClient()
  return (user: UserDto | null) => client.setQueryData(SESSION_KEY, user)
}

export const useLogout = () => useMutation({ mutationFn: () => api.post('/auth/logout'), onSuccess: () => switchUser(null) })

export function useT() {
  const { data } = useSession()
  const language = data?.preferences.language ?? 'en'
  return (key: TranslationKey, params?: Record<string, string>) => translate(language, key, params)
}
