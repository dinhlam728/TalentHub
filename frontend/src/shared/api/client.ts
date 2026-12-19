import axios, { AxiosHeaders, isAxiosError } from 'axios'

export interface ApiErrorBody {
  code: string
  message: string
  fieldErrors?: Record<string, string>
}

export interface PageResponse<T> {
  items: T[]
  page: number
  size: number
  totalItems: number
  totalPages: number
}

export const api = axios.create({
  baseURL: '/api/v1',
  timeout: 10_000,
})

const PUBLIC_AUTH_PATHS = new Set(['/auth/login', '/auth/register'])
const PUBLIC_JOB_DETAIL_PATH = /^\/jobs\/\d+$/

function normalizePath(url: string | undefined): string {
  if (!url) return ''
  const path = url.split('?', 1)[0]
  return path.startsWith('/') ? path : `/${path}`
}

function isPublicRequest(method: string | undefined, url: string | undefined): boolean {
  const path = normalizePath(url)
  if (PUBLIC_AUTH_PATHS.has(path)) return true
  const normalizedMethod = (method ?? 'get').toLowerCase()
  return normalizedMethod === 'get' && (path === '/jobs' || PUBLIC_JOB_DETAIL_PATH.test(path))
}

let requestInterceptorId: number | null = null
let responseInterceptorId: number | null = null

export interface ApiAuthHooks {
  getAccessToken: () => string | null
  onUnauthorized: () => void
}

export function configureApiAuth({ getAccessToken, onUnauthorized }: ApiAuthHooks) {
  if (requestInterceptorId !== null) {
    api.interceptors.request.eject(requestInterceptorId)
  }
  if (responseInterceptorId !== null) {
    api.interceptors.response.eject(responseInterceptorId)
  }

  requestInterceptorId = api.interceptors.request.use((config) => {
    const token = getAccessToken()
    const headers = AxiosHeaders.from(config.headers)
    if (token && !headers.has('Authorization') && !isPublicRequest(config.method, config.url)) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    config.headers = headers
    return config
  })

  responseInterceptorId = api.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (isAxiosError(error) && error.response?.status === 401) {
        const currentToken = getAccessToken()
        const sentAuth = error.config?.headers
          ? AxiosHeaders.from(error.config.headers).get('Authorization')
          : undefined
        // Only clear the session if the rejected request carried the current token.
        if (currentToken && sentAuth === `Bearer ${currentToken}`) {
          onUnauthorized()
        }
      }
      return Promise.reject(error)
    },
  )
}

export function getApiError(error: unknown): ApiErrorBody | null {
  if (!isAxiosError<ApiErrorBody>(error)) return null
  const data = error.response?.data
  if (!data || typeof data !== 'object' || typeof data.code !== 'string') return null
  return data
}
