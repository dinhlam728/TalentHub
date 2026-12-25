export interface ProfilePayload {
  fullName: string | null
  contactEmail: string | null
  professionalTitle: string | null
  phone: string | null
  summary: string | null
  experience: string | null
  education: string | null
  cvUrl: string | null
  portfolioUrl: string | null
  skillIds: number[]
}

export interface CandidateProfile extends ProfilePayload {
  createdAt: string
  updatedAt: string
}

export interface Skill {
  id: number
  name: string
}
