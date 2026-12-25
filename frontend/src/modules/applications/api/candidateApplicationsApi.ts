import { api } from '../../../shared/api/client'
import type { PageResponse } from '../../../shared/api/client'
import type {
  ApplicationDetail,
  ApplicationSummary,
  CandidateApplicationListItem,
} from '../types/applicationTypes'

export async function submitApplication(jobId: number, cvUrl: string) {
  const { data } = await api.post<ApplicationSummary>(`/jobs/${jobId}/applications`, { cvUrl })
  return data
}

export async function listCandidateApplications(page: number, size: number, signal: AbortSignal) {
  const { data } = await api.get<PageResponse<CandidateApplicationListItem>>('/me/applications', {
    params: { page, size },
    signal,
  })
  return data
}

export async function getCandidateApplication(id: number, signal: AbortSignal) {
  const { data } = await api.get<ApplicationDetail>(`/me/applications/${id}`, { signal })
  return data
}

export async function withdrawApplication(id: number) {
  const { data } = await api.post<ApplicationSummary>(`/me/applications/${id}/withdraw`)
  return data
}
