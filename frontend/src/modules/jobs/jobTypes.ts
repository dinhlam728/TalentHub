export type JobStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED'
export type ExperienceLevel = 'ENTRY_LEVEL' | 'MID_LEVEL' | 'SENIOR'
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP'

export interface Job {
  jobId: number
  title: string
  description: string | null
  requirements: string | null
  requiredSkills: string | null
  location: string | null
  experienceLevel: ExperienceLevel | null
  employmentType: EmploymentType | null
  salaryMin: number | null
  salaryMax: number | null
  deadlineAt: string | null
  status: JobStatus
  publishedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface JobDraftPayload {
  title: string
  description: string | null
  requirements: string | null
  requiredSkills: string | null
  location: string | null
  experienceLevel: ExperienceLevel | null
  employmentType: EmploymentType | null
  salaryMin: number | null
  salaryMax: number | null
  deadlineAt: string | null
}

export const EXPERIENCE_LEVELS: { value: ExperienceLevel; label: string }[] = [
  { value: 'ENTRY_LEVEL', label: 'Entry level' },
  { value: 'MID_LEVEL', label: 'Mid level' },
  { value: 'SENIOR', label: 'Senior' },
]

export const EMPLOYMENT_TYPES: { value: EmploymentType; label: string }[] = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'INTERNSHIP', label: 'Internship' },
]

export const EXPERIENCE_LEVEL_LABELS: Record<ExperienceLevel, string> = {
  ENTRY_LEVEL: 'Entry level',
  MID_LEVEL: 'Mid level',
  SENIOR: 'Senior',
}

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
}

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  DRAFT: 'Draft',
  PUBLISHED: 'Published',
  CLOSED: 'Closed',
}

export const JOB_STATUS_VARIANTS: Record<JobStatus, string> = {
  DRAFT: 'secondary',
  PUBLISHED: 'success',
  CLOSED: 'dark',
}

export const JOB_FIELD_LABELS: Record<string, string> = {
  title: 'Job title',
  description: 'Description',
  requirements: 'Requirements',
  requiredSkills: 'Required skills',
  location: 'Location',
  experienceLevel: 'Experience level',
  employmentType: 'Employment type',
  salaryMin: 'Minimum salary',
  salaryMax: 'Maximum salary',
  deadlineAt: 'Application deadline',
}

const salaryFormatter = new Intl.NumberFormat('vi-VN')

export function isJobExpired(job: Job) {
  return job.status === 'PUBLISHED' && job.deadlineAt !== null && Date.parse(job.deadlineAt) <= Date.now()
}

export function formatSalaryRange(min: number | null, max: number | null) {
  if (min !== null && max !== null) {
    return `${salaryFormatter.format(min)} – ${salaryFormatter.format(max)} VND/month`
  }
  if (min !== null) {
    return `From ${salaryFormatter.format(min)} VND/month`
  }
  if (max !== null) {
    return `Up to ${salaryFormatter.format(max)} VND/month`
  }
  return 'Not specified'
}

export function formatDateTime(iso: string | null) {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function toDateTimeLocalValue(iso: string | null) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function fromDateTimeLocalValue(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return null
  const date = new Date(trimmed)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString()
}
