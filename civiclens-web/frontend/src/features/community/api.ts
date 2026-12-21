import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CreateTopicInput, ReplyDto, TopicDto } from '@civiclens/shared'
import { api, type Query } from '@/services/api'

const KEY = ['forums'] as const

export const useTopics = (query: Query) =>
  useQuery({ queryKey: [...KEY, 'list', query], queryFn: () => api.page<TopicDto>('/forums', query), placeholderData: keepPreviousData })
/** Reading a topic counts a view, so it is not read again on every focus. */
export const useTopic = (id: string) =>
  useQuery({ queryKey: [...KEY, 'topic', id], queryFn: () => api.get<TopicDto>(`/forums/${id}`), refetchOnWindowFocus: false })
export const useReplies = (id: string, page: number) =>
  useQuery({
    queryKey: [...KEY, 'replies', id, page],
    queryFn: () => api.page<ReplyDto>(`/forums/${id}/replies`, { page, limit: 50 }),
    placeholderData: keepPreviousData,
  })

const useRefreshLists = () => {
  const client = useQueryClient()
  return () => client.invalidateQueries({ queryKey: [...KEY, 'list'] })
}

export function useCreateTopic() {
  const onSuccess = useRefreshLists()
  return useMutation({ mutationFn: (data: CreateTopicInput) => api.post<TopicDto>('/forums', data), onSuccess, meta: { silent: true } })
}
export function useDeleteTopic(id: string) {
  const onSuccess = useRefreshLists()
  return useMutation({ mutationFn: () => api.delete(`/forums/${id}`), onSuccess })
}

/** Like, follow and pin all answer with the changed topic. */
export function useTopicAction(id: string) {
  const client = useQueryClient()
  const refresh = useRefreshLists()
  return useMutation({
    mutationFn: (action: 'like' | 'follow' | 'pin') => api.post<TopicDto>(`/forums/${id}/${action}`),
    onSuccess: (topic) => {
      client.setQueryData([...KEY, 'topic', id], topic)
      return refresh()
    },
  })
}

function useReplyMutation<V, R>(topicId: string, mutationFn: (variables: V) => Promise<R>, countChange = 0, silent = false) {
  const client = useQueryClient()
  const refresh = useRefreshLists()
  return useMutation({
    mutationFn,
    meta: { silent },
    onSuccess: () => {
      client.setQueryData([...KEY, 'topic', topicId], (t: TopicDto | undefined) => t && { ...t, replies: t.replies + countChange })
      void refresh()
      return client.invalidateQueries({ queryKey: [...KEY, 'replies', topicId] })
    },
  })
}
export const useReply = (topicId: string) =>
  useReplyMutation(topicId, (data: { content: string; parentId?: string }) => api.post<ReplyDto>(`/forums/${topicId}/replies`, data), 1, true)
export const useLikeReply = (topicId: string) =>
  useReplyMutation(topicId, (id: string) => api.post<{ hasLiked: boolean }>(`/forums/${topicId}/replies/${id}/like`))
export const useDeleteReply = (topicId: string) =>
  useReplyMutation(topicId, (id: string) => api.delete(`/forums/${topicId}/replies/${id}`), -1)
