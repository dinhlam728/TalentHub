import { api, getApiError } from '../../shared/api/client'

export type Role = 'CANDIDATE' | 'RECRUITER'

export interface Account {
  id: number
  email: string
  role: Role
}

export interface Credentials {
  email: string
  password: string
}

interface LoginResponse {
  accessToken: string
}

export async function register(credentials: Credentials) {
  const { data } = await api.post<Account>('/auth/register', credentials)
  return data
}

export async function login(credentials: Credentials) {
  const { data } = await api.post<LoginResponse>('/auth/login', credentials)
  return data.accessToken
}

export async function getMe(signal: AbortSignal) {
  const { data } = await api.get<Account>('/me', { signal })
  return data
}

export function authErrorMessage(error: unknown) {
  switch (getApiError(error)?.code) {
    case 'INVALID_CREDENTIALS':
      return 'Email or password is incorrect.'
    case 'EMAIL_ALREADY_REGISTERED':
      return 'An account already exists for this email.'
    case 'VALIDATION_ERROR':
      return 'Check your email and password and try again.'
    default:
      return 'Could not complete the request. Please try again.'
  }
}
