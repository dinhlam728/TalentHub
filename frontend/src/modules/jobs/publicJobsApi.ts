import { api } from '../../shared/api/client'
import type { PageResponse } from '../../shared/api/client'
import type { EmploymentType, ExperienceLevel, Job } from './jobTypes'

export type PublicJobSort =
  | 'publishedAt,desc'
  | 'publishedAt,asc'
  | 'deadlineAt,asc'
  | 'deadlineAt,desc'
  | 'title,asc'
  | 'title,desc'

export const DEFAULT_PUBLIC_JOB_SORT: PublicJobSort = 'publishedAt,desc'

export const PUBLIC_JOB_SORT_OPTIONS: { value: PublicJobSort; label: string }[] = [
  { value: 'publishedAt,desc', label: 'Newest published' },
  { value: 'publishedAt,asc', label: 'Oldest published' },
  { value: 'deadlineAt,asc', label: 'Deadline soonest' },
  { value: 'deadlineAt,desc', label: 'Deadline latest' },
  { value: 'title,asc', label: 'Title (A–Z)' },
  { value: 'title,desc', label: 'Title (Z–A)' },
]

export interface PublicJobSearchParams {
  q?: string
  location?: string
  experienceLevel?: ExperienceLevel
  employmentType?: EmploymentType
  sort: PublicJobSort
  page: number
  size: number
}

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
