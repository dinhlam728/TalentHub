import { Alert, Button, Spinner } from 'react-bootstrap'
import { useCurrentAccount } from '../modules/auth/hooks/useCurrentAccount'
import { AppLayout } from './layouts/AppLayout'
import { AppRouter } from './router/AppRouter'
import './App.css'

export default function App() {
  const { accessToken, account, sessionRejected, signOut } = useCurrentAccount()
  const currentAccount = accessToken ? account.data : undefined

  return (
    <AppLayout currentAccount={currentAccount} hasSession={Boolean(accessToken)} signOut={signOut}>
      {accessToken && (account.isPending || sessionRejected) ? (
        <div className="session-status" role="status">
          <Spinner as="span" size="sm" className="me-2" aria-hidden="true" /> Checking your session…
        </div>
      ) : accessToken && account.isError && !currentAccount ? (
        <Alert variant="warning" className="session-status">
          <p>Could not check your session.</p>
          <Button variant="outline-dark" disabled={account.isFetching} onClick={() => void account.refetch()}>
            {account.isFetching ? 'Checking…' : 'Try again'}
          </Button>
        </Alert>
      ) : (
        <AppRouter currentAccount={currentAccount} />
      )}
    </AppLayout>
  )
}
