import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AuditEntryDto, ChangePasswordInput, Preferences, UpdateProfileInput, UserDto, VerificationDto, GhanaCardInput } from '@civiclens/shared'
import { switchUser } from '@/app/queryClient'
import { useSetUser } from '@/hooks/useSession'
import { api } from '@/services/api'

const silent = { silent: true }

export function useUpdateProfile() {
  const onSuccess = useSetUser()
  return useMutation({ mutationFn: (data: UpdateProfileInput) => api.patch<UserDto>('/me', data), onSuccess, meta: silent })
}
export function useUpdatePhoto() {
  const onSuccess = useSetUser()
  return useMutation({
    mutationFn: (photo: File) => {
      const form = new FormData()
      form.append('photo', photo)
      return api.put<UserDto>('/me/photo', form)
    },
    onSuccess,
  })
}
export function usePreferences() {
  const onSuccess = useSetUser()
  return useMutation({ mutationFn: (data: Partial<Preferences>) => api.patch<UserDto>('/me/preferences', data), onSuccess })
}
export const useChangePassword = () =>
  useMutation({ mutationFn: (data: ChangePasswordInput) => api.post('/auth/change-password', data), meta: silent })
export function useDeleteAccount() {
  const onSuccess = () => switchUser(null)
  return useMutation({ mutationFn: (password: string) => api.delete('/me', { password }), onSuccess, meta: silent })
}
export const useDownloadData = () => useMutation({ mutationFn: () => api.download('/me/export') })

export interface SessionInfo {
  id: string
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
  lastSeenAt: string
  isCurrent: boolean
}
export const useSessions = () => useQuery({ queryKey: ['sessions'], queryFn: () => api.get<SessionInfo[]>('/me/sessions') })
export function useEndOtherSession() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/me/sessions/${id}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ['sessions'] }),
  })
}
export const useActivity = (page: number) =>
  useQuery({ queryKey: ['activity', page], queryFn: () => api.page<AuditEntryDto>('/me/activity', { page }), placeholderData: keepPreviousData })

export const useVerification = () => useQuery({ queryKey: ['verification'], queryFn: () => api.get<VerificationDto>('/verification') })
export function useSubmitCard() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (data: GhanaCardInput) => api.post<VerificationDto>('/verification', data),
    onSuccess: (status) => client.setQueryData(['verification'], status),
    meta: silent,
  })
}
