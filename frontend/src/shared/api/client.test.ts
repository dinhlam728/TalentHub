import { AxiosError, AxiosHeaders } from 'axios'
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api, configureApiAuth } from './client'

function okAdapter(capturedHeaders: AxiosHeaders[]): AxiosAdapter {
  return async (config) => {
    capturedHeaders.push(AxiosHeaders.from(config.headers))
    return {
      data: {},
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
}

function unauthorizedAdapter(onRequest?: (config: InternalAxiosRequestConfig) => void): AxiosAdapter {
  return async (config) => {
    onRequest?.(config)
    throw new AxiosError(
      'Unauthorized',
      'ERR_BAD_REQUEST',
      config,
      null,
      {
        data: { code: 'UNAUTHORIZED', message: 'A valid access token is required.' },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config,
      },
    )
  }
}

describe('configureApiAuth interceptors', () => {
  let token: string | null = 'current-token'
  let onUnauthorized: ReturnType<typeof vi.fn<() => void>>

  beforeEach(() => {
    token = 'current-token'
    onUnauthorized = vi.fn<() => void>()
    configureApiAuth({
      getAccessToken: () => token,
      onUnauthorized,
    })
  })

  it('omits Authorization header on public auth and public job read endpoints', async () => {
    const captured: AxiosHeaders[] = []
    const adapter = okAdapter(captured)

    await api.post('/auth/login', {}, { adapter })
    await api.post('/auth/register', {}, { adapter })
    await api.get('/jobs', { adapter })
    await api.get('/jobs?q=java&page=1', { adapter })
    await api.get('/jobs/42', { adapter })
    await api.get('/jobs/42?ref=list', { adapter })
    await api.request({ url: '/jobs', adapter })

    expect(captured).toHaveLength(7)
    for (const headers of captured) {
      expect(headers.get('Authorization')).toBeUndefined()
    }
  })

  it('attaches Authorization header on authenticated endpoints including applying to a job', async () => {
    const captured: AxiosHeaders[] = []
    const adapter = okAdapter(captured)

    await api.post('/jobs/42/applications', { cvUrl: 'https://example.test/cv.pdf' }, { adapter })
    await api.get('/me', { adapter })
    await api.get('/me/profile', { adapter })
    await api.get('/skills', { adapter })
    await api.get('/recruiter/jobs', { adapter })

    expect(captured).toHaveLength(5)
    for (const headers of captured) {
      expect(headers.get('Authorization')).toBe('Bearer current-token')
    }
  })

  it('clears the session on 401 only when the rejected request carried the current token', async () => {
    await expect(api.get('/me', { adapter: unauthorizedAdapter() })).rejects.toBeInstanceOf(AxiosError)
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('does not clear the session on 401 from /auth/login', async () => {
    await expect(api.post('/auth/login', {}, { adapter: unauthorizedAdapter() })).rejects.toBeInstanceOf(AxiosError)
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('does not clear the session on 401 from a stale token', async () => {
    const adapter = unauthorizedAdapter(() => {
      // Simulate the user signing into a newer session before the older request failed.
      token = 'newer-token'
    })
    await expect(api.get('/recruiter/jobs', { adapter })).rejects.toBeInstanceOf(AxiosError)
    expect(onUnauthorized).not.toHaveBeenCalled()
  })
})
