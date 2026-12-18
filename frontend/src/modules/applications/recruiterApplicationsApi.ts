import { api } from '../../shared/api/client'
import type { PageResponse } from '../../shared/api/client'
import type {
  ApplicationDetail,
  ApplicationStatus,
  ApplicationSummary,
  RecruiterApplicationListItem,
  RecruiterTargetStatus,
} from './applicationTypes'

export interface RecruiterApplicationFilters {
  jobId?: number
  status?: ApplicationStatus
}

export async function listRecruiterApplications(
  page: number, size: number, filters: RecruiterApplicationFilters, signal: AbortSignal,
) {
  const { data } = await api.get<PageResponse<RecruiterApplicationListItem>>('/recruiter/applications', {
    params: { page, size, ...filters },
    signal,
  })
  return data
}

export async function getRecruiterApplication(id: number, signal: AbortSignal) {
  const { data } = await api.get<ApplicationDetail>(`/recruiter/applications/${id}`, { signal })
  return data
}

export async function updateRecruiterApplicationStatus(id: number, status: RecruiterTargetStatus) {
  const { data } = await api.patch<ApplicationSummary>(`/recruiter/applications/${id}/status`, { status })
  return data
}
