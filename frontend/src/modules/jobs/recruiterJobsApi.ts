import { api, getApiError } from '../../shared/api/client'
import type { PageResponse } from '../../shared/api/client'
import type { Job, JobDraftPayload } from './jobTypes'

export async function listRecruiterJobs(page: number, size: number, signal: AbortSignal) {
  const { data } = await api.get<PageResponse<Job>>('/recruiter/jobs', {
    params: { page, size },
    signal,
  })
  return data
}

export async function getRecruiterJob(jobId: number, signal: AbortSignal) {
  const { data } = await api.get<Job>(`/recruiter/jobs/${jobId}`, { signal })
  return data
}

export async function createRecruiterJob(payload: JobDraftPayload) {
  const { data } = await api.post<Job>('/recruiter/jobs', payload)
  return data
}

export async function updateRecruiterJob(jobId: number, payload: JobDraftPayload) {
  const { data } = await api.patch<Job>(`/recruiter/jobs/${jobId}`, payload)
  return data
}

export async function publishRecruiterJob(jobId: number) {
  const { data } = await api.post<Job>(`/recruiter/jobs/${jobId}/publish`)
  return data
}

export async function closeRecruiterJob(jobId: number) {
  const { data } = await api.post<Job>(`/recruiter/jobs/${jobId}/close`)
  return data
}

export function jobErrorMessage(error: unknown, fallback = 'Could not complete the request. Please try again.') {
  const apiError = getApiError(error)
  switch (apiError?.code) {
    case 'JOB_NOT_FOUND':
      return 'Job posting was not found.'
    case 'JOB_NOT_READY':
      return 'Complete all required fields and set a future deadline before publishing.'
    case 'INVALID_JOB_STATE':
      return 'The current job status does not allow this action.'
    case 'VALIDATION_ERROR':
      return 'Check the highlighted fields and try again.'
    case 'FORBIDDEN':
      return 'You do not have permission to manage this job posting.'
    default:
      return fallback
  }
}
