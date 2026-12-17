import { skipToken, useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useEffect } from 'react'
import { getMe } from './authApi'
import { useSession } from './session'

export function useCurrentAccount() {
  const { accessToken, revision, setAccessToken } = useSession()
  const account = useQuery({
    queryKey: ['auth', 'me', revision],
    queryFn: accessToken ? ({ signal }) => getMe(accessToken, signal) : skipToken,
    retry: false,
  })
  const sessionRejected = isAxiosError(account.error) && account.error.response?.status === 401

  useEffect(() => {
    if (accessToken && sessionRejected && useSession.getState().revision === revision) {
      setAccessToken(null)
    }
  }, [accessToken, sessionRejected, revision, setAccessToken])

  return { accessToken, account, sessionRejected, signOut: () => setAccessToken(null) }
}
