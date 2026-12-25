import { useCallback, useState } from 'react'
import { Alert, Badge, Button, Col, Modal, Row, Spinner } from 'react-bootstrap'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getApiError } from '../../../shared/api/client'
import { formatDateTime } from '../../../shared/utils/dateTime'
import { JobForm } from '../components/JobForm'
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  JOB_FIELD_LABELS,
  JOB_STATUS_LABELS,
  JOB_STATUS_VARIANTS,
} from '../constants/jobOptions'
import {
  useCloseRecruiterJob,
  usePublishRecruiterJob,
  useRecruiterJob,
  useUpdateRecruiterJob,
} from '../hooks/useRecruiterJobs'
import type { JobDraftPayload } from '../types/jobTypes'
import { jobErrorMessage } from '../utils/jobErrorMessage'
import { formatSalaryRange, isJobExpired } from '../utils/jobUtils'

function parseJobId(raw: string | undefined) {
  if (!raw || !/^\d+$/.test(raw)) return null
  const parsed = Number(raw)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
}

function RecruiterJobDetail({
  jobId,
  backTo,
  initialNotice,
}: {
  jobId: number
  backTo: string
  initialNotice: string | null
}) {
  const jobQuery = useRecruiterJob(jobId)
  const updateJob = useUpdateRecruiterJob(jobId)
  const publishJob = usePublishRecruiterJob()
  const closeJob = useCloseRecruiterJob()

  const [notice, setNotice] = useState<string | null>(initialNotice)
  const [actionError, setActionError] = useState<string | null>(null)
  const [publishFieldErrors, setPublishFieldErrors] = useState<Record<string, string> | undefined>(undefined)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [showCloseModal, setShowCloseModal] = useState(false)

  const handleDirtyChange = useCallback((dirty: boolean) => {
    setHasUnsavedChanges(dirty)
    if (dirty) {
      setActionError(null)
      setPublishFieldErrors(undefined)
    }
  }, [])

  if (jobQuery.isPending) {
    return (
      <section className="page-card">
        <div className="py-4 text-center" role="status">
          <Spinner as="span" size="sm" className="me-2" aria-hidden="true" /> Loading job posting…
        </div>
      </section>
    )
  }

  if (jobQuery.isError) {
    const isNotFound = getApiError(jobQuery.error)?.code === 'JOB_NOT_FOUND'
    return (
      <section className="page-card">
        <h1>{isNotFound ? 'Job posting not found' : 'Could not load job posting'}</h1>
        <Alert variant={isNotFound ? 'secondary' : 'warning'} className="mt-3">
          {jobErrorMessage(jobQuery.error, 'Could not load this job posting.')}
        </Alert>
        <div className="d-flex gap-2">
          <Link className="btn btn-outline-primary" to={backTo}>Back to jobs</Link>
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
  const expired = isJobExpired(job)

  const handleSaveDraft = async (payload: JobDraftPayload) => {
    setNotice(null)
    setActionError(null)
    setPublishFieldErrors(undefined)
    try {
      await updateJob.mutateAsync(payload)
      setNotice('Draft changes saved.')
    } catch (error) {
      // Refreshing the job after a conflict can unmount JobForm.
      if (getApiError(error)?.code !== 'INVALID_JOB_STATE') throw error
      setActionError('The job status changed. Your draft changes were not saved.')
    }
  }

  const handlePublish = async () => {
    setNotice(null)
    setActionError(null)
    setPublishFieldErrors(undefined)
    try {
      await publishJob.mutateAsync(job.jobId)
      setNotice('Job posting is now published.')
    } catch (error) {
      const apiError = getApiError(error)
      setActionError(jobErrorMessage(error))
      if (apiError?.code === 'JOB_NOT_READY' && apiError.fieldErrors) {
        setPublishFieldErrors(apiError.fieldErrors)
      }
    }
  }

  const handleConfirmClose = async () => {
    setNotice(null)
    setActionError(null)
    try {
      await closeJob.mutateAsync(job.jobId)
      setShowCloseModal(false)
      setNotice('Job posting has been closed.')
    } catch (error) {
      setShowCloseModal(false)
      setActionError(jobErrorMessage(error))
    }
  }

  return (
    <section className="page-card" aria-labelledby="job-detail-heading">
      <div className="page-header">
        <div>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
            <h1 id="job-detail-heading" className="mb-0">{job.title}</h1>
            <Badge bg={JOB_STATUS_VARIANTS[job.status]}>{JOB_STATUS_LABELS[job.status]}</Badge>
            {expired && <Badge bg="warning" text="dark">Expired</Badge>}
          </div>
          <p className="page-subtitle mb-0">
            Job #{job.jobId} · Last updated {formatDateTime(job.updatedAt)}
            {job.publishedAt ? ` · Published ${formatDateTime(job.publishedAt)}` : ''}
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Link className="btn btn-outline-secondary" to={backTo}>Back to jobs</Link>
          {job.status !== 'DRAFT' && (
            <Link className="btn btn-outline-primary" to={`/recruiter/applications?jobId=${job.jobId}`}>View applications</Link>
          )}
          {job.status === 'DRAFT' && (
            <Button
              variant="success"
              disabled={publishJob.isPending || updateJob.isPending || hasUnsavedChanges}
              title={hasUnsavedChanges ? 'Save your draft changes before publishing.' : undefined}
              onClick={() => void handlePublish()}
            >
              {publishJob.isPending ? 'Publishing…' : 'Publish job'}
            </Button>
          )}
          {job.status === 'PUBLISHED' && (
            <Button
              variant="outline-danger"
              disabled={closeJob.isPending}
              onClick={() => setShowCloseModal(true)}
            >
              {closeJob.isPending ? 'Closing…' : 'Close job'}
            </Button>
          )}
        </div>
      </div>

      {notice && (
        <Alert variant="success" dismissible onClose={() => setNotice(null)}>
          {notice}
        </Alert>
      )}

      {actionError && (
        <Alert
          variant="danger"
          dismissible
          onClose={() => {
            setActionError(null)
            setPublishFieldErrors(undefined)
          }}
        >
          <div>{actionError}</div>
          {publishFieldErrors && Object.keys(publishFieldErrors).length > 0 && (
            <ul className="mb-0 mt-2">
              {Object.entries(publishFieldErrors).map(([field, message]) => (
                <li key={field}>
                  <strong>{JOB_FIELD_LABELS[field] ?? field}:</strong> {message}
                </li>
              ))}
            </ul>
          )}
        </Alert>
      )}

      {job.status === 'DRAFT' ? (
        <>
          <Alert variant="light" className="border small">
            {hasUnsavedChanges
              ? 'You have unsaved changes. Save the draft before publishing.'
              : 'Required to publish: title, description, requirements, location, experience level, employment type, and a future deadline.'}
          </Alert>
          <fieldset disabled={publishJob.isPending || updateJob.isPending} aria-label="Draft details">
            <JobForm
              key={`${job.jobId}-${job.updatedAt}`}
              job={job}
              submitLabel="Save draft"
              submittingLabel="Saving draft…"
              externalFieldErrors={publishFieldErrors}
              onDirtyChange={handleDirtyChange}
              onSubmit={handleSaveDraft}
            />
          </fieldset>
        </>
      ) : (
        <div className="job-readonly">
          <Alert variant="light" className="border small">
            {job.status === 'PUBLISHED'
              ? expired
                ? 'This job deadline has passed, so it no longer accepts new applications. You can still close it or process existing applications.'
                : 'Published jobs cannot be edited. Close the job when you stop accepting new applications.'
              : 'This job is closed and cannot be reopened. Create a new job posting for a new recruiting round.'}
          </Alert>

          <Row className="g-3 mb-4">
            <Col sm={6} lg={3}>
              <div className="detail-label">Location</div>
              <div>{job.location ?? '—'}</div>
            </Col>
            <Col sm={6} lg={3}>
              <div className="detail-label">Experience level</div>
              <div>{job.experienceLevel ? EXPERIENCE_LEVEL_LABELS[job.experienceLevel] : '—'}</div>
            </Col>
            <Col sm={6} lg={3}>
              <div className="detail-label">Employment type</div>
              <div>{job.employmentType ? EMPLOYMENT_TYPE_LABELS[job.employmentType] : '—'}</div>
            </Col>
            <Col sm={6} lg={3}>
              <div className="detail-label">Application deadline</div>
              <div>{formatDateTime(job.deadlineAt)}</div>
            </Col>
            <Col sm={12}>
              <div className="detail-label">Salary range</div>
              <div>{formatSalaryRange(job.salaryMin, job.salaryMax)}</div>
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
            <div className="mb-2">
              <h2 className="detail-section-heading">Required skills</h2>
              <p className="detail-prose">{job.requiredSkills}</p>
            </div>
          )}
        </div>
      )}

      <Modal
        show={showCloseModal}
        onHide={() => { if (!closeJob.isPending) setShowCloseModal(false) }}
        backdrop={closeJob.isPending ? 'static' : true}
        keyboard={!closeJob.isPending}
        centered
      >
        <Modal.Header closeButton={!closeJob.isPending}>
          <Modal.Title>Close job posting</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-2">
            Close <strong>{job.title}</strong>?
          </p>
          <p className="text-muted small mb-0">
            Closed jobs stop accepting new applications and cannot be reopened. Existing applications can still be
            reviewed and updated.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" disabled={closeJob.isPending} onClick={() => setShowCloseModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" disabled={closeJob.isPending} onClick={() => void handleConfirmClose()}>
            {closeJob.isPending ? 'Closing…' : 'Close job'}
          </Button>
        </Modal.Footer>
      </Modal>
    </section>
  )
}

export function RecruiterJobDetailPage() {
  const { jobId: rawJobId } = useParams()
  const location = useLocation()
  const backTo = `/recruiter/jobs${location.search}`
  const jobId = parseJobId(rawJobId)
  const initialNotice = typeof location.state?.notice === 'string' ? location.state.notice : null

  if (jobId === null) {
    return (
      <section className="page-card">
        <h1>Job posting not found</h1>
        <p className="text-muted">The requested job ID is invalid.</p>
        <Link className="btn btn-outline-primary" to={backTo}>Back to jobs</Link>
      </section>
    )
  }

  return <RecruiterJobDetail key={jobId} jobId={jobId} backTo={backTo} initialNotice={initialNotice} />
}
