import { parsePageParam } from '../../shared/pagination/pageParam'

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

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  APPLIED: 'Applied',
  SCREENING: 'Screening',
  INTERVIEW: 'Interview',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
}

export type RecruiterTargetStatus = 'SCREENING' | 'INTERVIEW' | 'HIRED' | 'REJECTED'

export const RECRUITER_TRANSITIONS: Record<ApplicationStatus, readonly RecruiterTargetStatus[]> = {
  APPLIED: ['SCREENING', 'REJECTED'],
  SCREENING: ['INTERVIEW', 'REJECTED'],
  INTERVIEW: ['HIRED', 'REJECTED'],
  HIRED: [],
  REJECTED: [],
  WITHDRAWN: [],
}

export const APPLICATIONS_PAGE_SIZE = 10

export function parseApplicationPage(raw: string | null) {
  return parsePageParam(raw, APPLICATIONS_PAGE_SIZE)
}

export function parsePositiveId(raw: string | null | undefined) {
  if (!raw || !/^\d+$/.test(raw)) return null
  const id = Number(raw)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

export function parseApplicationStatus(raw: string | null) {
  return raw && Object.hasOwn(APPLICATION_STATUS_LABELS, raw) ? raw as ApplicationStatus : undefined
}

export function canWithdraw(status: ApplicationStatus) {
  return status === 'APPLIED' || status === 'SCREENING' || status === 'INTERVIEW'
}
