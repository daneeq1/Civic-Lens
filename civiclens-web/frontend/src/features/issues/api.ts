import { keepPreviousData, useMutation, useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query'
import type {
  AgencyUpdateDto, AgencyUpdateInput, CommentDto, CreateIssueData, IssueDetailDto, IssueDto, IssueStats, MapIssueDto, UpdateStatusInput,
} from '@civiclens/shared'
import { api, type Paged, type Query } from '@/services/api'

const KEY = ['issues'] as const

export const useIssues = (query: Query) =>
  useQuery({ queryKey: [...KEY, 'list', query], queryFn: () => api.page<IssueDto>('/issues', query), placeholderData: keepPreviousData })
export const useTrendingIssues = () =>
  useQuery({ queryKey: [...KEY, 'trending'], queryFn: () => api.get<IssueDto[]>('/issues/trending') })
export const useIssueStats = () => useQuery({ queryKey: [...KEY, 'stats'], queryFn: () => api.get<IssueStats>('/issues/stats') })
export const useMapIssues = (query: Query) =>
  useQuery({ queryKey: [...KEY, 'map', query], queryFn: () => api.get<MapIssueDto[]>('/issues/map', query), placeholderData: keepPreviousData })
export const useIssue = (id: string) =>
  useQuery({ queryKey: [...KEY, 'detail', id], queryFn: () => api.get<IssueDetailDto>(`/issues/${id}`) })
export const useComments = (id: string, page: number) =>
  useQuery({
    queryKey: [...KEY, 'comments', id, page],
    queryFn: () => api.page<CommentDto>(`/issues/${id}/comments`, { page, limit: 50 }),
    placeholderData: keepPreviousData,
  })

/** Everything about issues is read again after a change; points and badges may have changed too. */
function useIssueMutation<V, R>(mutationFn: (variables: V) => Promise<R>, silent = false) {
  const client = useQueryClient()
  return useMutation({
    mutationFn,
    meta: { silent },
    onSuccess: () =>
      Promise.all([client.invalidateQueries({ queryKey: KEY }), client.invalidateQueries({ queryKey: ['civic'] })]),
  })
}

type Vote = { hasUpvoted: boolean; upvotes: number }
type Votable = { id: string } & Vote
const applyVote = <T extends Votable>(issue: T, vote: (current: Vote) => Vote): T => ({ ...issue, ...vote(issue) })

function patchCached(data: unknown, id: string, vote: (current: Vote) => Vote): unknown {
  const each = (issue: IssueDto) => (issue.id === id ? applyVote(issue, vote) : issue)
  if (Array.isArray(data)) return (data as IssueDto[]).map((i) => ('upvotes' in i ? each(i) : i))
  if (!data || typeof data !== 'object') return data
  if ('pages' in data) return { ...data, pages: (data as InfiniteData<unknown>).pages.map((p) => patchCached(p, id, vote)) }
  if ('items' in data) return { ...data, items: (data as Paged<IssueDto>).items.map((i) => ('upvotes' in i ? each(i) : i)) }
  return 'upvotes' in data ? each(data as IssueDto) : data
}

/** The count changes at once and is corrected by the answer, or put back after an error. */
export function useVote() {
  const client = useQueryClient()
  const patch = (id: string, vote: (current: Vote) => Vote) =>
    client.setQueriesData({ queryKey: KEY }, (data: unknown) => patchCached(data, id, vote))
  return useMutation({
    mutationFn: (id: string) => api.post<Vote>(`/issues/${id}/vote`),
    onMutate: async (id) => {
      await client.cancelQueries({ queryKey: KEY })
      const before = client.getQueriesData({ queryKey: KEY })
      patch(id, (v) => ({ hasUpvoted: !v.hasUpvoted, upvotes: v.upvotes + (v.hasUpvoted ? -1 : 1) }))
      return { before }
    },
    onError: (_error, _id, context) => context?.before.forEach(([key, data]) => client.setQueryData(key, data)),
    onSuccess: (vote, id) => {
      patch(id, () => vote)
      void client.invalidateQueries({ queryKey: ['civic'] })
    },
  })
}

export interface NewIssue {
  data: CreateIssueData
  photos: File[]
}
export const useCreateIssue = () =>
  useIssueMutation(({ data, photos }: NewIssue) => {
    const form = new FormData()
    for (const [key, value] of Object.entries(data)) if (value !== undefined) form.append(key, String(value))
    for (const photo of photos) form.append('images', photo)
    return api.post<IssueDetailDto>('/issues', form)
  }, true)

export const useDeleteIssue = (id: string) => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api.delete(`/issues/${id}`),
    onSuccess: () => client.removeQueries({ queryKey: KEY }),
  })
}
export const useUpdateStatus = (id: string) =>
  useIssueMutation((data: UpdateStatusInput) => api.patch<IssueDetailDto>(`/issues/${id}/status`, data), true)

export const useSaveComment = (issueId: string) =>
  useIssueMutation(
    ({ id, content }: { id?: string; content: string }) =>
      id
        ? api.patch<CommentDto>(`/issues/${issueId}/comments/${id}`, { content })
        : api.post<CommentDto>(`/issues/${issueId}/comments`, { content }),
    true,
  )
export const useDeleteComment = (issueId: string) =>
  useIssueMutation((id: string) => api.delete(`/issues/${issueId}/comments/${id}`))

export const useSaveAgencyUpdate = (issueId: string) =>
  useIssueMutation(
    ({ id, data }: { id?: string; data: AgencyUpdateInput }) =>
      id
        ? api.patch<AgencyUpdateDto>(`/issues/${issueId}/agency-updates/${id}`, data)
        : api.post<AgencyUpdateDto>(`/issues/${issueId}/agency-updates`, data),
    true,
  )
export const useDeleteAgencyUpdate = (issueId: string) =>
  useIssueMutation((id: string) => api.delete(`/issues/${issueId}/agency-updates/${id}`))
