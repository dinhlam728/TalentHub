import { skipToken, useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { getMe } from '../api/authApi'
import { useSession } from '../stores/session'

export function useCurrentAccount() {
  const { accessToken, revision, setAccessToken } = useSession()
  const account = useQuery({
    queryKey: ['auth', 'me', revision],
    queryFn: accessToken ? ({ signal }) => getMe(signal) : skipToken,
    retry: false,
  })
  const sessionRejected = isAxiosError(account.error) && account.error.response?.status === 401

  return { accessToken, account, sessionRejected, signOut: () => setAccessToken(null) }
}
