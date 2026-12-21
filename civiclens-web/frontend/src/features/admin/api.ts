import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AdminOverviewDto, AuditEntryDto, UpdateUserInput, UserDto, VerificationReviewDto } from '@civiclens/shared'
import { api, type Query } from '@/services/api'

const KEY = ['admin'] as const
const usePage = <T,>(name: string, path: string, query: Query) =>
  useQuery({ queryKey: [...KEY, name, query], queryFn: () => api.page<T>(path, query), placeholderData: keepPreviousData })

export const useOverview = () => useQuery({ queryKey: [...KEY, 'overview'], queryFn: () => api.get<AdminOverviewDto>('/admin/overview') })
export const useUsers = (query: Query) => usePage<UserDto>('users', '/admin/users', query)
export const useAuditLogs = (query: Query) => usePage<AuditEntryDto>('audit', '/admin/audit-logs', query)
export const useVerifications = (query: Query) => usePage<VerificationReviewDto>('verifications', '/admin/verifications', query)

function useAdminMutation<V>(mutationFn: (variables: V) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => client.invalidateQueries({ queryKey: KEY }) })
}
export const useUpdateUser = () => useAdminMutation(({ id, data }: { id: string; data: UpdateUserInput }) => api.patch<UserDto>(`/admin/users/${id}`, data))
export const useReview = () =>
  useAdminMutation(({ id, ...data }: { id: string; decision: 'verified' | 'failed'; reason?: string }) => api.post(`/admin/verifications/${id}/review`, data))
export const useExportAudit = () => useMutation({ mutationFn: (query: Query) => api.download('/admin/audit-logs/export', query) })
