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

export interface RecruiterApplicationListItem extends CandidateApplicationListItem {
  candidateName: string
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
  jobTitle: string
  profileSnapshot: ProfileSnapshot
  history: ApplicationHistoryEvent[]
}

export type RecruiterTargetStatus = 'SCREENING' | 'INTERVIEW' | 'HIRED' | 'REJECTED'

export interface RecruiterApplicationFilters {
  jobId?: number
  status?: ApplicationStatus
}
