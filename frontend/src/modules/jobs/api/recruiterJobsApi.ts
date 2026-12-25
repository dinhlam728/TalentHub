import { api } from '../../../shared/api/client'
import type { PageResponse } from '../../../shared/api/client'
import type { Job, JobDraftPayload } from '../types/jobTypes'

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
