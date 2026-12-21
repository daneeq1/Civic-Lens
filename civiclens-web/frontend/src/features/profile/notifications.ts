import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { NotificationDto } from '@civiclens/shared'
import { SESSION_KEY } from '@/app/queryClient'
import { useSession } from '@/hooks/useSession'
import { api } from '@/services/api'

const KEY = ['notifications'] as const
const POLL_MS = 60_000

export function useUnreadCount(): number {
  const { data: user } = useSession()
  const { data } = useQuery({
    queryKey: [...KEY, 'unread'],
    queryFn: () => api.get<{ count: number }>('/notifications/unread-count'),
    enabled: !!user,
    refetchInterval: POLL_MS,
  })
  return data?.count ?? 0
}

export const useNotifications = (page: number) =>
  useQuery({ queryKey: [...KEY, 'list', page], queryFn: () => api.page<NotificationDto>('/notifications', { page }) })

export function useNotificationActions() {
  const client = useQueryClient()
  const options = {
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: KEY })
      // The message may be about the account itself, such as an approval.
      await client.invalidateQueries({ queryKey: SESSION_KEY })
    },
  }
  return {
    read: useMutation({ mutationFn: (id: string) => api.post(`/notifications/${id}/read`), ...options }),
    readAll: useMutation({ mutationFn: () => api.post('/notifications/read-all'), ...options }),
    remove: useMutation({ mutationFn: (id: string) => api.delete(`/notifications/${id}`), ...options }),
  }
}
