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

export interface LoginResponse {
  accessToken: string
}
