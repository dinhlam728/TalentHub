import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getApiError } from '../../../shared/api/client'
import { useSession } from '../../auth/stores/session'
import {
  closeRecruiterJob,
  createRecruiterJob,
  getRecruiterJob,
  listRecruiterJobs,
  publishRecruiterJob,
  updateRecruiterJob,
} from '../api/recruiterJobsApi'
import type { JobDraftPayload } from '../types/jobTypes'
import { publicJobKeys } from './usePublicJobs'

export const RECRUITER_JOBS_PAGE_SIZE = 10

export const recruiterJobKeys = {
  all: ['recruiter', 'jobs'] as const,
  lists: (revision: number) => [...recruiterJobKeys.all, revision, 'list'] as const,
  list: (revision: number, page: number, size: number) =>
    [...recruiterJobKeys.lists(revision), { page, size }] as const,
  details: (revision: number) => [...recruiterJobKeys.all, revision, 'detail'] as const,
  detail: (revision: number, jobId: number) => [...recruiterJobKeys.details(revision), jobId] as const,
}

function isStaleJobError(error: unknown) {
  const code = getApiError(error)?.code
  return code === 'INVALID_JOB_STATE' || code === 'JOB_NOT_FOUND'
}

export function useRecruiterJobsList(page: number, size = RECRUITER_JOBS_PAGE_SIZE) {
  const revision = useSession((state) => state.revision)
  return useQuery({
    queryKey: recruiterJobKeys.list(revision, page, size),
    queryFn: ({ signal }) => listRecruiterJobs(page, size, signal),
    retry: false,
  })
}

export function useRecruiterJob(jobId: number | null) {
  const revision = useSession((state) => state.revision)
  return useQuery({
    queryKey: jobId === null ? [...recruiterJobKeys.details(revision), 'invalid'] : recruiterJobKeys.detail(revision, jobId),
    queryFn: jobId === null ? skipToken : ({ signal }) => getRecruiterJob(jobId, signal),
    retry: false,
  })
}

export function useCreateRecruiterJob() {
  const revision = useSession((state) => state.revision)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: JobDraftPayload) => createRecruiterJob(payload),
    onSuccess: async (created) => {
      const detailKey = recruiterJobKeys.detail(revision, created.jobId)
      await queryClient.cancelQueries({ queryKey: detailKey, exact: true })
      if (useSession.getState().revision !== revision) return
      queryClient.setQueryData(detailKey, created)
      void queryClient.invalidateQueries({ queryKey: recruiterJobKeys.lists(revision) })
    },
  })
}

export function useUpdateRecruiterJob(jobId: number) {
  const revision = useSession((state) => state.revision)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: JobDraftPayload) => updateRecruiterJob(jobId, payload),
    onSuccess: async (updated) => {
      const detailKey = recruiterJobKeys.detail(revision, updated.jobId)
      await queryClient.cancelQueries({ queryKey: detailKey, exact: true })
      if (useSession.getState().revision !== revision) return
      queryClient.setQueryData(detailKey, updated)
      void queryClient.invalidateQueries({ queryKey: recruiterJobKeys.lists(revision) })
    },
    onSettled: async (_data, error) => {
      if (!error || !isStaleJobError(error) || useSession.getState().revision !== revision) return
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: recruiterJobKeys.detail(revision, jobId), exact: true }),
        queryClient.invalidateQueries({ queryKey: recruiterJobKeys.lists(revision) }),
      ])
    },
  })
}

export function usePublishRecruiterJob() {
  const revision = useSession((state) => state.revision)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (jobId: number) => publishRecruiterJob(jobId),
    onSuccess: async (published) => {
      void queryClient.invalidateQueries({ queryKey: publicJobKeys.all })
      const detailKey = recruiterJobKeys.detail(revision, published.jobId)
      await queryClient.cancelQueries({ queryKey: detailKey, exact: true })
      if (useSession.getState().revision !== revision) return
      queryClient.setQueryData(detailKey, published)
      void queryClient.invalidateQueries({ queryKey: recruiterJobKeys.lists(revision) })
    },
    onSettled: async (_data, error, jobId) => {
      if (!error || !isStaleJobError(error) || useSession.getState().revision !== revision) return
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: recruiterJobKeys.detail(revision, jobId), exact: true }),
        queryClient.invalidateQueries({ queryKey: recruiterJobKeys.lists(revision) }),
        queryClient.invalidateQueries({ queryKey: publicJobKeys.all }),
      ])
    },
  })
}

export function useCloseRecruiterJob() {
  const revision = useSession((state) => state.revision)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (jobId: number) => closeRecruiterJob(jobId),
    onSuccess: async (closed) => {
      void queryClient.invalidateQueries({ queryKey: publicJobKeys.all })
      const detailKey = recruiterJobKeys.detail(revision, closed.jobId)
      await queryClient.cancelQueries({ queryKey: detailKey, exact: true })
      if (useSession.getState().revision !== revision) return
      queryClient.setQueryData(detailKey, closed)
      void queryClient.invalidateQueries({ queryKey: recruiterJobKeys.lists(revision) })
    },
    onSettled: async (_data, error, jobId) => {
      if (!error || !isStaleJobError(error) || useSession.getState().revision !== revision) return
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: recruiterJobKeys.detail(revision, jobId), exact: true }),
        queryClient.invalidateQueries({ queryKey: recruiterJobKeys.lists(revision) }),
        queryClient.invalidateQueries({ queryKey: publicJobKeys.all }),
      ])
    },
  })
}
