import { lazy, Suspense } from 'react'
import { Alert, Button, Container, Spinner } from 'react-bootstrap'
import { Link, NavLink, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import type { Account, Role } from '../modules/auth/authApi'
import { useCurrentAccount } from '../modules/auth/useCurrentAccount'
import { PublicJobsPage } from '../modules/jobs/PublicJobsPage'
import './App.css'

const PublicJobDetailPage = lazy(() =>
  import('../modules/jobs/PublicJobDetailPage').then((module) => ({ default: module.PublicJobDetailPage })),
)
const AuthForm = lazy(() =>
  import('../modules/auth/AuthForm').then((module) => ({ default: module.AuthForm })),
)
const CandidateProfilePage = lazy(() =>
  import('../modules/profile/CandidateProfilePage').then((module) => ({ default: module.CandidateProfilePage })),
)
const CandidateApplicationsPage = lazy(() =>
  import('../modules/applications/CandidateApplicationsPage').then((module) => ({ default: module.CandidateApplicationsPage })),
)
const CandidateApplicationDetailPage = lazy(() =>
  import('../modules/applications/CandidateApplicationDetailPage').then((module) => ({ default: module.CandidateApplicationDetailPage })),
)
const RecruiterJobsPage = lazy(() =>
  import('../modules/jobs/RecruiterJobsPage').then((module) => ({ default: module.RecruiterJobsPage })),
)
const RecruiterJobCreatePage = lazy(() =>
  import('../modules/jobs/RecruiterJobCreatePage').then((module) => ({ default: module.RecruiterJobCreatePage })),
)
const RecruiterJobDetailPage = lazy(() =>
  import('../modules/jobs/RecruiterJobDetailPage').then((module) => ({ default: module.RecruiterJobDetailPage })),
)
const RecruiterApplicationsPage = lazy(() =>
  import('../modules/applications/RecruiterApplicationsPage').then((module) => ({ default: module.RecruiterApplicationsPage })),
)
const RecruiterApplicationDetailPage = lazy(() =>
  import('../modules/applications/RecruiterApplicationDetailPage').then((module) => ({ default: module.RecruiterApplicationDetailPage })),
)

const homePath: Record<Role, string> = {
  CANDIDATE: '/candidate',
  RECRUITER: '/recruiter/jobs',
}

function CandidateHome({ account }: { account: Account }) {
  return (
    <section className="workspace-card" aria-labelledby="workspace-heading">
      <h1 id="workspace-heading">Candidate home</h1>
      <p className="mb-3">Signed in as <strong>{account.email}</strong></p>
      <div className="d-flex flex-wrap gap-2">
        <Link className="btn btn-primary" to="/candidate/profile">My profile</Link>
        <Link className="btn btn-outline-primary" to="/candidate/applications">My applications</Link>
        <Link className="btn btn-outline-primary" to="/jobs">Browse open jobs</Link>
      </div>
    </section>
  )
}

function RequireRole({ account, role }: { account: Account | undefined; role: Role }) {
  if (!account) return <Navigate to="/login" replace />
  if (account.role !== role) return <Navigate to={homePath[account.role]} replace />
  return <Outlet />
}

function App() {
  const { accessToken, account, sessionRejected, signOut } = useCurrentAccount()
  const currentAccount = accessToken ? account.data : undefined
  const authRedirectPath = currentAccount ? homePath[currentAccount.role] : '/jobs'

  return (
    <div className="app-shell">
      <header className="app-header">
        <Container className="app-header-content flex-wrap py-2">
          <div className="d-flex flex-wrap align-items-center gap-2 gap-md-4">
            <Link className="brand" to="/jobs" aria-label="TalentHub home">
              <span className="brand-mark" aria-hidden="true">TH</span>
              <span>TalentHub</span>
            </Link>
            <nav aria-label="Primary navigation" className="app-nav flex-wrap">
              <NavLink to="/jobs" className={({ isActive }) => isActive ? 'app-nav-link active' : 'app-nav-link'}>
                Jobs
              </NavLink>
              {currentAccount?.role === 'RECRUITER' && (
                <>
                  <NavLink to="/recruiter/jobs" className={({ isActive }) => isActive ? 'app-nav-link active' : 'app-nav-link'}>
                    My jobs
                  </NavLink>
                  <NavLink to="/recruiter/applications" className={({ isActive }) => isActive ? 'app-nav-link active' : 'app-nav-link'}>
                    Applications
                  </NavLink>
                </>
              )}
              {currentAccount?.role === 'CANDIDATE' && (
                <>
                  <NavLink to="/candidate/profile" className={({ isActive }) => isActive ? 'app-nav-link active' : 'app-nav-link'}>
                    My profile
                  </NavLink>
                  <NavLink to="/candidate/applications" className={({ isActive }) => isActive ? 'app-nav-link active' : 'app-nav-link'}>
                    My applications
                  </NavLink>
                </>
              )}
            </nav>
          </div>
          {accessToken ? (
            <div className="d-flex align-items-center gap-3">
              {currentAccount && (
                <span className="account-email d-none d-sm-inline">{currentAccount.email}</span>
              )}
              <Button variant="outline-primary" size="sm" onClick={signOut}>Sign out</Button>
            </div>
          ) : (
            <div className="d-flex align-items-center gap-2">
              <Link className="btn btn-outline-primary btn-sm" to="/login">Sign in</Link>
              <Link className="btn btn-primary btn-sm" to="/register">Register</Link>
            </div>
          )}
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
          <Suspense fallback={
            <div className="session-status" role="status">
              <Spinner as="span" size="sm" className="me-2" aria-hidden="true" /> Loading page…
            </div>
          }>
            <Routes>
              <Route path="/" element={<Navigate to="/jobs" replace />} />
              <Route path="/jobs" element={<PublicJobsPage />} />
              <Route path="/jobs/:jobId" element={<PublicJobDetailPage account={currentAccount} />} />
              <Route path="/login" element={currentAccount
                ? <Navigate to={authRedirectPath} replace />
                : <AuthForm key="login" mode="login" />} />
              <Route path="/register" element={currentAccount
                ? <Navigate to={authRedirectPath} replace />
                : <AuthForm key="register" mode="register" />} />

              <Route element={<RequireRole account={currentAccount} role="CANDIDATE" />}>
                <Route path="/candidate" element={currentAccount ? <CandidateHome account={currentAccount} /> : null} />
                <Route path="/candidate/profile" element={<CandidateProfilePage />} />
                <Route path="/candidate/applications" element={<CandidateApplicationsPage />} />
                <Route path="/candidate/applications/:applicationId" element={<CandidateApplicationDetailPage />} />
              </Route>

              <Route element={<RequireRole account={currentAccount} role="RECRUITER" />}>
                <Route path="/recruiter" element={<Navigate to="/recruiter/jobs" replace />} />
                <Route path="/recruiter/jobs" element={<RecruiterJobsPage />} />
                <Route path="/recruiter/jobs/new" element={<RecruiterJobCreatePage />} />
                <Route path="/recruiter/jobs/:jobId" element={<RecruiterJobDetailPage />} />
                <Route path="/recruiter/applications" element={<RecruiterApplicationsPage />} />
                <Route path="/recruiter/applications/:applicationId" element={<RecruiterApplicationDetailPage />} />
              </Route>

              <Route path="*" element={
                <section className="workspace-card">
                  <h1>Page not found</h1>
                  <Link to="/jobs">Back to open jobs</Link>
                </section>
              } />
            </Routes>
          </Suspense>
        )}
      </Container>
    </div>
  )
}

export default App
