import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ChallengeDto, LeaderboardEntryDto, ModuleDto, ProgressDto, QuizResultDto } from '@civiclens/shared'
import { api } from '@/services/api'

const KEY = ['civic'] as const
export const useProgress = () => useQuery({ queryKey: [...KEY, 'progress'], queryFn: () => api.get<ProgressDto>('/civic/progress') })
export const useChallenges = () => useQuery({ queryKey: [...KEY, 'challenges'], queryFn: () => api.get<ChallengeDto[]>('/civic/challenges') })
export const useLeaderboard = () => useQuery({ queryKey: [...KEY, 'leaderboard'], queryFn: () => api.get<LeaderboardEntryDto[]>('/civic/leaderboard') })
export const useModules = () => useQuery({ queryKey: [...KEY, 'modules'], queryFn: () => api.get<ModuleDto[]>('/civic/modules') })
export const useModule = (id: string) => useQuery({ queryKey: [...KEY, 'module', id], queryFn: () => api.get<ModuleDto>(`/civic/modules/${id}`) })
export function useSubmitQuiz(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (answers: number[]) => api.post<QuizResultDto>(`/civic/modules/${id}/quiz`, { answers }),
    onSuccess: () => client.invalidateQueries({ queryKey: KEY }),
  })
}
