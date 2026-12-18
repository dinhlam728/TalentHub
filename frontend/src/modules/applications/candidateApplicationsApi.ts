import { api } from '../../shared/api/client'

interface SubmittedApplication {
  id: number
  jobId: number
  status: 'APPLIED'
  appliedAt: string
}

export async function submitApplication(jobId: number, cvUrl: string) {
  const { data } = await api.post<SubmittedApplication>(`/jobs/${jobId}/applications`, { cvUrl })
  return data
}
