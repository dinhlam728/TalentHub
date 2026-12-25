import { lazy } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import type { Account } from '../../modules/auth/types/authTypes'
import { PublicJobsPage } from '../../modules/jobs/pages/PublicJobsPage'
import { RequireGuest, RequireRole } from '../guards/RouteGuards'
import { PageBoundary } from '../PageBoundary'
import { CandidateHomePage } from '../pages/CandidateHomePage'

const PublicJobDetailPage = lazy(() =>
  import('../../modules/jobs/pages/PublicJobDetailPage').then((module) => ({ default: module.PublicJobDetailPage })),
)
const AuthForm = lazy(() =>
  import('../../modules/auth/components/AuthForm').then((module) => ({ default: module.AuthForm })),
)
const CandidateProfilePage = lazy(() =>
  import('../../modules/profile/pages/CandidateProfilePage').then((module) => ({ default: module.CandidateProfilePage })),
)
const CandidateApplicationsPage = lazy(() =>
  import('../../modules/applications/pages/CandidateApplicationsPage').then((module) => ({ default: module.CandidateApplicationsPage })),
)
const CandidateApplicationDetailPage = lazy(() =>
  import('../../modules/applications/pages/CandidateApplicationDetailPage').then((module) => ({ default: module.CandidateApplicationDetailPage })),
)
const RecruiterJobsPage = lazy(() =>
  import('../../modules/jobs/pages/RecruiterJobsPage').then((module) => ({ default: module.RecruiterJobsPage })),
)
const RecruiterJobCreatePage = lazy(() =>
  import('../../modules/jobs/pages/RecruiterJobCreatePage').then((module) => ({ default: module.RecruiterJobCreatePage })),
)
const RecruiterJobDetailPage = lazy(() =>
  import('../../modules/jobs/pages/RecruiterJobDetailPage').then((module) => ({ default: module.RecruiterJobDetailPage })),
)
const RecruiterApplicationsPage = lazy(() =>
  import('../../modules/applications/pages/RecruiterApplicationsPage').then((module) => ({ default: module.RecruiterApplicationsPage })),
)
const RecruiterApplicationDetailPage = lazy(() =>
  import('../../modules/applications/pages/RecruiterApplicationDetailPage').then((module) => ({ default: module.RecruiterApplicationDetailPage })),
)

export function AppRouter({ currentAccount }: { currentAccount: Account | undefined }) {
  const { pathname } = useLocation()

  return (
    <PageBoundary key={pathname}>
      <Routes>
        <Route path="/" element={<Navigate to="/jobs" replace />} />
        <Route path="/jobs" element={<PublicJobsPage />} />
        <Route path="/jobs/:jobId" element={<PublicJobDetailPage account={currentAccount} />} />

        <Route element={<RequireGuest account={currentAccount} />}>
          <Route path="/login" element={<AuthForm key="login" mode="login" />} />
          <Route path="/register" element={<AuthForm key="register" mode="register" />} />
        </Route>

        <Route element={<RequireRole account={currentAccount} role="CANDIDATE" />}>
          <Route path="/candidate" element={currentAccount ? <CandidateHomePage account={currentAccount} /> : null} />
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
    </PageBoundary>
  )
}
