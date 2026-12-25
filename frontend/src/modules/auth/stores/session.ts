import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { queryClient } from '../../../shared/query/queryClient'

interface SessionState {
  accessToken: string | null
  revision: number
  setAccessToken: (accessToken: string | null) => void
}

export const useSession = create<SessionState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      revision: 0,
      setAccessToken(accessToken) {
        if (get().accessToken === accessToken) return
        queryClient.clear()
        set((state) => ({ accessToken, revision: state.revision + 1 }))
      },
    }),
    {
      name: 'talenthub-session',
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ accessToken }) => ({ accessToken }),
    },
  ),
)
