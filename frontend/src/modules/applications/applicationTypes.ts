export type ApplicationStatus = 'APPLIED' | 'SCREENING' | 'INTERVIEW' | 'HIRED' | 'REJECTED' | 'WITHDRAWN'

export interface ApplicationSummary {
  id: number
  jobId: number
  status: ApplicationStatus
  appliedAt: string
}

export interface CandidateApplicationListItem extends ApplicationSummary {
  jobTitle: string
}

export interface ProfileSnapshot {
  fullName: string
  contactEmail: string
  professionalTitle: string
  phone: string | null
  summary: string | null
  experience: string | null
  education: string | null
  cvUrl: string
  portfolioUrl: string | null
  skills: string[]
}

export interface ApplicationHistoryEvent {
  id: number
  actorId: number
  oldStatus: ApplicationStatus | null
  newStatus: ApplicationStatus
  changedAt: string
}

export interface ApplicationDetail extends ApplicationSummary {
  profileSnapshot: ProfileSnapshot
  history: ApplicationHistoryEvent[]
}

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  APPLIED: 'Applied',
  SCREENING: 'Screening',
  INTERVIEW: 'Interview',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
}

export function canWithdraw(status: ApplicationStatus) {
  return status === 'APPLIED' || status === 'SCREENING' || status === 'INTERVIEW'
}
