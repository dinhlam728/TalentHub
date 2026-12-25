import { api } from '../../../shared/api/client'
import type { Account, Credentials, LoginResponse } from '../types/authTypes'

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
