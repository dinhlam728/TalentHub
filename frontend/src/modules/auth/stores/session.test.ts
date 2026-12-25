import { afterEach, describe, expect, it, vi } from 'vitest'

function createMemoryStorage(): Storage {
  const store = new Map<string, string>()
  return {
    get length() {
      return store.size
    },
    clear() {
      store.clear()
    },
    getItem(key: string) {
      return store.get(key) ?? null
    },
    key(index: number) {
      return [...store.keys()][index] ?? null
    },
    removeItem(key: string) {
      store.delete(key)
    },
    setItem(key: string, value: string) {
      store.set(key, value)
    },
  }
}

describe('useSession', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('increments revision and clears queryClient when accessToken changes', async () => {
    vi.stubGlobal('sessionStorage', createMemoryStorage())
    vi.resetModules()
    const [{ queryClient }, { useSession }] = await Promise.all([
      import('../../../shared/query/queryClient'),
      import('./session'),
    ])
    const clearSpy = vi.spyOn(queryClient, 'clear')

    expect(useSession.getState().accessToken).toBeNull()
    expect(useSession.getState().revision).toBe(0)

    useSession.getState().setAccessToken('token-a')
    expect(useSession.getState().accessToken).toBe('token-a')
    expect(useSession.getState().revision).toBe(1)
    expect(clearSpy).toHaveBeenCalledTimes(1)

    // Setting the exact same token should be a no-op.
    useSession.getState().setAccessToken('token-a')
    expect(useSession.getState().revision).toBe(1)
    expect(clearSpy).toHaveBeenCalledTimes(1)

    useSession.getState().setAccessToken(null)
    expect(useSession.getState().accessToken).toBeNull()
    expect(useSession.getState().revision).toBe(2)
    expect(clearSpy).toHaveBeenCalledTimes(2)
  })
})
