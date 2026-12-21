import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ServiceRequestDto, TrackedItemDto, updateServiceRequestSchema } from '@civiclens/shared'
import type { z } from 'zod'
import { api, type Query } from '@/services/api'

const KEY = ['services'] as const
const silent = { silent: true }

export const useRequests = (query: Query) =>
  useQuery({ queryKey: [...KEY, 'list', query], queryFn: () => api.page<ServiceRequestDto>('/service-requests', query), placeholderData: keepPreviousData })
export const useRequest = (id: string) =>
  useQuery({ queryKey: [...KEY, 'detail', id], queryFn: () => api.get<ServiceRequestDto>(`/service-requests/${id}`) })
export const useTracked = () => useQuery({ queryKey: [...KEY, 'tracked'], queryFn: () => api.get<TrackedItemDto[]>('/tracking') })
export const useTrack = () =>
  useMutation({ mutationFn: (code: string) => api.get<TrackedItemDto>(`/tracking/${encodeURIComponent(code)}`), meta: silent })

function useChange<V>(mutationFn: (variables: V) => Promise<ServiceRequestDto>) {
  const client = useQueryClient()
  return useMutation({ mutationFn, meta: silent, onSuccess: () => client.invalidateQueries({ queryKey: KEY }) })
}
export const useCreateRequest = () =>
  useChange((data: { serviceCode: string; description: string }) => api.post<ServiceRequestDto>('/service-requests', data))
export const useUpdateRequest = (id: string) =>
  useChange((data: z.input<typeof updateServiceRequestSchema>) => api.patch<ServiceRequestDto>(`/service-requests/${id}`, data))
export const useSendMessage = (id: string) =>
  useChange((message: string) => api.post<ServiceRequestDto>(`/service-requests/${id}/messages`, { message }))
