import { isAxiosError } from 'axios'
import { api } from '../../shared/api/client'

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

export async function getMe(accessToken: string, signal: AbortSignal) {
  const { data } = await api.get<Account>('/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  })
  return data
}

export function authErrorMessage(error: unknown) {
  if (isAxiosError<{ code: string }>(error)) {
    switch (error.response?.data?.code) {
      case 'INVALID_CREDENTIALS':
        return 'Email or password is incorrect.'
      case 'EMAIL_ALREADY_REGISTERED':
        return 'An account already exists for this email.'
      case 'VALIDATION_ERROR':
        return 'Check your email and password and try again.'
    }
  }
  return 'Could not complete the request. Please try again.'
}
