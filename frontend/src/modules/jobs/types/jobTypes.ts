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

export type PublicJobSort =
  | 'publishedAt,desc'
  | 'publishedAt,asc'
  | 'deadlineAt,asc'
  | 'deadlineAt,desc'
  | 'title,asc'
  | 'title,desc'

export interface PublicJobSearchParams {
  q?: string
  location?: string
  experienceLevel?: ExperienceLevel
  employmentType?: EmploymentType
  sort: PublicJobSort
  page: number
  size: number
}
