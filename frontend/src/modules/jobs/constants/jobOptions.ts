import type { EmploymentType, ExperienceLevel, JobStatus, PublicJobSort } from '../types/jobTypes'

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

export const DEFAULT_PUBLIC_JOB_SORT: PublicJobSort = 'publishedAt,desc'

export const PUBLIC_JOB_SORT_OPTIONS: { value: PublicJobSort; label: string }[] = [
  { value: 'publishedAt,desc', label: 'Newest published' },
  { value: 'publishedAt,asc', label: 'Oldest published' },
  { value: 'deadlineAt,asc', label: 'Deadline soonest' },
  { value: 'deadlineAt,desc', label: 'Deadline latest' },
  { value: 'title,asc', label: 'Title (A–Z)' },
  { value: 'title,desc', label: 'Title (Z–A)' },
]
