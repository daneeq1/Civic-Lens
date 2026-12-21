import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  Agency, AgencyMessageDto, AgencyPlaceDto, AgencyPlaceInput, AgencyReportDto, AgencyReportStatusInput, AgencyReporterDto,
  AgencyReportSummaryDto, CreateAgencyReportData,
} from '@civiclens/shared'
import { api, type Query } from '@/services/api'

const KEY = ['agency-reports'] as const

export const usePlaces = (agency: Agency, all = false) =>
  useQuery({
    queryKey: [...KEY, 'places', agency, all],
    queryFn: () => api.get<AgencyPlaceDto[]>('/agency-reports/places', { agency, ...(all && { all }) }),
  })
export const useMyReports = (query: Query) =>
  useQuery({
    queryKey: [...KEY, 'mine', query],
    queryFn: () => api.page<AgencyReportSummaryDto>('/agency-reports/mine', query),
    placeholderData: keepPreviousData,
  })
export const useQueue = (query: Query) =>
  useQuery({
    queryKey: [...KEY, 'queue', query],
    queryFn: () => api.page<AgencyReportSummaryDto>('/agency-reports', query),
    placeholderData: keepPreviousData,
  })
export const useReport = (id: string) =>
  useQuery({ queryKey: [...KEY, 'detail', id], queryFn: () => api.get<AgencyReportDto>(`/agency-reports/${id}`) })

function useReportMutation<V, R>(mutationFn: (variables: V) => Promise<R>) {
  const client = useQueryClient()
  return useMutation({ mutationFn, meta: { silent: true }, onSuccess: () => client.invalidateQueries({ queryKey: KEY }) })
}

export interface NewReport {
  data: CreateAgencyReportData
  evidence: File[]
}
/** Dates go as ISO text, so the server reads the same moment whatever its time zone. */
export const useCreateReport = () =>
  useReportMutation(({ data, evidence }: NewReport) => {
    const form = new FormData()
    for (const [key, value] of Object.entries(data)) {
      if (value === undefined || value === null) continue
      form.append(key, value instanceof Date ? value.toISOString() : String(value))
    }
    for (const file of evidence) form.append('evidence', file)
    return api.post<AgencyReportDto>('/agency-reports', form)
  })

export const useUpdateStatus = (id: string) =>
  useReportMutation((body: AgencyReportStatusInput) => api.patch<AgencyReportDto>(`/agency-reports/${id}/status`, body))
export const useSendMessage = (id: string) =>
  useReportMutation((body: string) => api.post<AgencyMessageDto>(`/agency-reports/${id}/messages`, { body }))
export const useEscalate = (id: string) => useReportMutation(() => api.post<AgencyReportDto>(`/agency-reports/${id}/escalate`))
/** Never cached: the answer is shown once, to the administrator who asked. */
export const useReveal = (id: string) =>
  useMutation({ mutationFn: (reason: string) => api.post<AgencyReporterDto>(`/agency-reports/${id}/reveal`, { reason }), meta: { silent: true } })

export const useCreatePlace = () => useReportMutation((body: AgencyPlaceInput) => api.post<AgencyPlaceDto>('/agency-reports/places', body))
export const useEditPlace = () =>
  useReportMutation(({ id, ...body }: { id: string; active?: boolean; name?: string; address?: string | null }) =>
    api.patch<AgencyPlaceDto>(`/agency-reports/places/${id}`, body),
  )
