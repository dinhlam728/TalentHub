import { Alert, Button, Container, Spinner } from 'react-bootstrap'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { AuthForm } from '../modules/auth/AuthForm'
import type { Account, Role } from '../modules/auth/authApi'
import { useCurrentAccount } from '../modules/auth/useCurrentAccount'
import './App.css'

const homePath: Record<Role, string> = {
  CANDIDATE: '/candidate',
  RECRUITER: '/recruiter',
}

function RoleHome({ account }: { account: Account }) {
  const title = account.role === 'CANDIDATE' ? 'Candidate home' : 'Recruiter home'

  return (
    <section className="workspace-card" aria-labelledby="workspace-heading">
      <h1 id="workspace-heading">{title}</h1>
      <p>Signed in as <strong>{account.email}</strong></p>
    </section>
  )
}

function ProtectedHome({ account, role }: { account: Account | undefined; role: Role }) {
  if (!account) return <Navigate to="/login" replace />
  if (account.role !== role) return <Navigate to={homePath[account.role]} replace />
  return <RoleHome account={account} />
}

function App() {
  const { accessToken, account, sessionRejected, signOut } = useCurrentAccount()
  const currentAccount = accessToken ? account.data : undefined
  const defaultPath = currentAccount ? homePath[currentAccount.role] : '/login'

  return (
    <div className="app-shell">
      <header className="app-header">
        <Container className="app-header-content">
          <Link className="brand" to="/" aria-label="TalentHub home">
            <span className="brand-mark" aria-hidden="true">TH</span>
            <span>TalentHub</span>
          </Link>
          {accessToken && <Button variant="outline-primary" onClick={signOut}>Sign out</Button>}
        </Container>
      </header>

      <Container as="main" className="app-content">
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
          <Routes>
            <Route path="/" element={<Navigate to={defaultPath} replace />} />
            <Route path="/login" element={currentAccount
              ? <Navigate to={defaultPath} replace />
              : <AuthForm key="login" mode="login" />} />
            <Route path="/register" element={currentAccount
              ? <Navigate to={defaultPath} replace />
              : <AuthForm key="register" mode="register" />} />
            <Route path="/candidate" element={<ProtectedHome account={currentAccount} role="CANDIDATE" />} />
            <Route path="/recruiter" element={<ProtectedHome account={currentAccount} role="RECRUITER" />} />
            <Route path="*" element={
              <section className="workspace-card">
                <h1>Page not found</h1>
                <Link to={defaultPath}>Back to home</Link>
              </section>
            } />
          </Routes>
        )}
      </Container>
    </div>
  )
}

export default App
