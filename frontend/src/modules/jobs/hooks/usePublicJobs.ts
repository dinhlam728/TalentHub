import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query'
import { getPublicJob, listPublicJobs } from '../api/publicJobsApi'
import type { PublicJobSearchParams } from '../types/jobTypes'

export const publicJobKeys = {
  all: ['public', 'jobs'] as const,
  lists: () => [...publicJobKeys.all, 'list'] as const,
  list: (params: PublicJobSearchParams) => [...publicJobKeys.lists(), params] as const,
  details: () => [...publicJobKeys.all, 'detail'] as const,
  detail: (jobId: number) => [...publicJobKeys.details(), jobId] as const,
}

export function usePublicJobs(params: PublicJobSearchParams) {
  return useQuery({
    queryKey: publicJobKeys.list(params),
    queryFn: ({ signal }) => listPublicJobs(params, signal),
    placeholderData: keepPreviousData,
    retry: false,
  })
}

export function usePublicJob(jobId: number | null) {
  return useQuery({
    queryKey: jobId === null ? [...publicJobKeys.details(), 'invalid'] : publicJobKeys.detail(jobId),
    queryFn: jobId === null ? skipToken : ({ signal }) => getPublicJob(jobId, signal),
    retry: false,
  })
}
