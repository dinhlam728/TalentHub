import { isAxiosError } from 'axios'
import { api, getApiError } from '../../shared/api/client'
import type { PageResponse } from '../../shared/api/client'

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

export async function getCandidateProfile(signal: AbortSignal) {
  try {
    const { data } = await api.get<CandidateProfile>('/me/profile', { signal })
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404 && getApiError(error)?.code === 'PROFILE_NOT_FOUND') {
      return null
    }
    throw error
  }
}

export async function saveCandidateProfile(payload: ProfilePayload) {
  const { data } = await api.put<CandidateProfile>('/me/profile', payload)
  return data
}

export async function listSkills(page: number, size: number, signal: AbortSignal) {
  const { data } = await api.get<PageResponse<Skill>>('/skills', { params: { page, size }, signal })
  return data
}
