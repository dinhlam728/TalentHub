import { lazy, Suspense } from 'react'
import { Alert, Badge, Button, Col, Row, Spinner } from 'react-bootstrap'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getApiError } from '../../../shared/api/client'
import { formatDateTime } from '../../../shared/utils/dateTime'
import type { Account } from '../../auth/types/authTypes'
import { EMPLOYMENT_TYPE_LABELS, EXPERIENCE_LEVEL_LABELS } from '../constants/jobOptions'
import { usePublicJob } from '../hooks/usePublicJobs'
import { jobErrorMessage } from '../utils/jobErrorMessage'
import { formatSalaryRange } from '../utils/jobUtils'

const JobApplicationForm = lazy(() =>
  import('../../applications/components/JobApplicationForm').then((module) => ({ default: module.JobApplicationForm })),
)

function parseJobId(raw: string | undefined) {
  if (!raw || !/^\d+$/.test(raw)) return null
  const parsed = Number(raw)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
}

export function PublicJobDetailPage({ account }: { account: Account | undefined }) {
  const { jobId: rawJobId } = useParams()
  const { search } = useLocation()
  const backTo = `/jobs${search}`
  const jobId = parseJobId(rawJobId)
  const jobQuery = usePublicJob(jobId)

  if (jobId === null) {
    return (
      <section className="page-card">
        <h1>Job posting not found</h1>
        <p className="text-muted">The requested job ID is invalid.</p>
        <Link className="btn btn-outline-primary" to={backTo}>Back to open jobs</Link>
      </section>
    )
  }

  if (jobQuery.isPending) {
    return (
      <section className="page-card">
        <div className="py-4 text-center" role="status">
          <Spinner as="span" size="sm" className="me-2" aria-hidden="true" /> Loading job details…
        </div>
      </section>
    )
  }

  if (jobQuery.isError) {
    const isNotFound = getApiError(jobQuery.error)?.code === 'JOB_NOT_FOUND'
    return (
      <section className="page-card">
        <h1>{isNotFound ? 'Job posting unavailable' : 'Could not load job posting'}</h1>
        <Alert variant={isNotFound ? 'secondary' : 'warning'} className="mt-3">
          {isNotFound
            ? 'This job posting is not available. It may be closed, expired, or not yet published.'
            : jobErrorMessage(jobQuery.error, 'Could not load this job posting.')}
        </Alert>
        <div className="d-flex gap-2">
          <Link className="btn btn-outline-primary" to={backTo}>Back to open jobs</Link>
          {!isNotFound && (
            <Button variant="outline-dark" disabled={jobQuery.isFetching} onClick={() => void jobQuery.refetch()}>
              {jobQuery.isFetching ? 'Loading…' : 'Try again'}
            </Button>
          )}
        </div>
      </section>
    )
  }

  const job = jobQuery.data

  return (
    <section className="page-card" aria-labelledby="public-job-detail-heading">
      <div className="page-header">
        <div>
          <h1 id="public-job-detail-heading">{job.title}</h1>
          <div className="d-flex flex-wrap align-items-center gap-2 mt-2">
            {job.experienceLevel && (
              <Badge bg="light" text="dark" className="border">
                {EXPERIENCE_LEVEL_LABELS[job.experienceLevel]}
              </Badge>
            )}
            {job.employmentType && (
              <Badge bg="primary" className="bg-opacity-10 text-primary border border-primary-subtle">
                {EMPLOYMENT_TYPE_LABELS[job.employmentType]}
              </Badge>
            )}
            <span className="text-muted small">Job #{job.jobId}</span>
          </div>
        </div>
        <Link className="btn btn-outline-secondary" to={backTo}>Back to open jobs</Link>
      </div>

      <Row className="g-3 mb-4">
        <Col sm={6} lg={3}>
          <div className="detail-label">Location</div>
          <div>{job.location ?? '—'}</div>
        </Col>
        <Col sm={6} lg={3}>
          <div className="detail-label">Salary range</div>
          <div>{formatSalaryRange(job.salaryMin, job.salaryMax)}</div>
        </Col>
        <Col sm={6} lg={3}>
          <div className="detail-label">Published</div>
          <div>{formatDateTime(job.publishedAt)}</div>
        </Col>
        <Col sm={6} lg={3}>
          <div className="detail-label">Application deadline</div>
          <div>{formatDateTime(job.deadlineAt)}</div>
        </Col>
      </Row>

      <div className="mb-4">
        <h2 className="detail-section-heading">Description</h2>
        <p className="detail-prose">{job.description ?? '—'}</p>
      </div>

      <div className="mb-4">
        <h2 className="detail-section-heading">Requirements</h2>
        <p className="detail-prose">{job.requirements ?? '—'}</p>
      </div>

      {job.requiredSkills && (
        <div className="mb-4">
          <h2 className="detail-section-heading">Required skills</h2>
          <p className="detail-prose">{job.requiredSkills}</p>
        </div>
      )}

      <div className="apply-callout">
        {!account ? (
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <strong>Interested in this position?</strong>
              <p className="text-muted small mb-0">Sign in or create a candidate account to prepare your application.</p>
            </div>
            <div className="d-flex gap-2">
              <Link className="btn btn-primary" to="/login">Sign in</Link>
              <Link className="btn btn-outline-primary" to="/register">Create account</Link>
            </div>
          </div>
        ) : account.role === 'CANDIDATE' ? (
          <Suspense fallback={
            <div className="py-2 text-muted small" role="status">
              <Spinner as="span" size="sm" className="me-2" aria-hidden="true" /> Loading application form…
            </div>
          }>
            <JobApplicationForm key={jobId} jobId={jobId} />
          </Suspense>
        ) : (
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <strong>Recruiter view</strong>
              <p className="text-muted small mb-0">You are viewing the public job listing as a recruiter.</p>
            </div>
            <Link className="btn btn-outline-primary" to="/recruiter/jobs">Manage my jobs</Link>
          </div>
        )}
      </div>
    </section>
  )
}
