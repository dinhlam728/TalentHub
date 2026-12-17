import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  closeRecruiterJob,
  createRecruiterJob,
  getRecruiterJob,
  listRecruiterJobs,
  publishRecruiterJob,
  updateRecruiterJob,
} from './recruiterJobsApi'
import type { JobDraftPayload } from './jobTypes'
import { publicJobKeys } from './usePublicJobs'

export const recruiterJobKeys = {
  all: ['recruiter', 'jobs'] as const,
  lists: () => [...recruiterJobKeys.all, 'list'] as const,
  list: (page: number, size: number) => [...recruiterJobKeys.lists(), { page, size }] as const,
  details: () => [...recruiterJobKeys.all, 'detail'] as const,
  detail: (jobId: number) => [...recruiterJobKeys.details(), jobId] as const,
}

export function useRecruiterJobsList(page: number, size = 10) {
  return useQuery({
    queryKey: recruiterJobKeys.list(page, size),
    queryFn: ({ signal }) => listRecruiterJobs(page, size, signal),
  })
}

export function useRecruiterJob(jobId: number | null) {
  return useQuery({
    queryKey: jobId === null ? [...recruiterJobKeys.details(), 'invalid'] : recruiterJobKeys.detail(jobId),
    queryFn: jobId === null ? skipToken : ({ signal }) => getRecruiterJob(jobId, signal),
    retry: false,
  })
}

export function useCreateRecruiterJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: JobDraftPayload) => createRecruiterJob(payload),
    onSuccess: (created) => {
      queryClient.setQueryData(recruiterJobKeys.detail(created.jobId), created)
      void queryClient.invalidateQueries({ queryKey: recruiterJobKeys.lists() })
    },
  })
}

export function useUpdateRecruiterJob(jobId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: JobDraftPayload) => updateRecruiterJob(jobId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(recruiterJobKeys.detail(updated.jobId), updated)
      void queryClient.invalidateQueries({ queryKey: recruiterJobKeys.lists() })
    },
  })
}

export function usePublishRecruiterJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (jobId: number) => publishRecruiterJob(jobId),
    onSuccess: (published) => {
      queryClient.setQueryData(recruiterJobKeys.detail(published.jobId), published)
      void queryClient.invalidateQueries({ queryKey: recruiterJobKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: publicJobKeys.all })
    },
  })
}

export function useCloseRecruiterJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (jobId: number) => closeRecruiterJob(jobId),
    onSuccess: (closed) => {
      queryClient.setQueryData(recruiterJobKeys.detail(closed.jobId), closed)
      void queryClient.invalidateQueries({ queryKey: recruiterJobKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: publicJobKeys.all })
    },
  })
}
