import { api } from '../../../shared/api/client'
import type { PageResponse } from '../../../shared/api/client'
import type { Job, PublicJobSearchParams } from '../types/jobTypes'

export async function listPublicJobs(params: PublicJobSearchParams, signal: AbortSignal) {
  const query: Record<string, string | number> = {
    page: params.page,
    size: params.size,
    sort: params.sort,
  }
  if (params.q) query.q = params.q
  if (params.location) query.location = params.location
  if (params.experienceLevel) query.experienceLevel = params.experienceLevel
  if (params.employmentType) query.employmentType = params.employmentType

  const { data } = await api.get<PageResponse<Job>>('/jobs', {
    params: query,
    signal,
  })
  return data
}

export async function getPublicJob(jobId: number, signal: AbortSignal) {
  const { data } = await api.get<Job>(`/jobs/${jobId}`, { signal })
  return data
}
