import { useState } from 'react'
import { Alert, Badge, Button, Modal, Pagination, Spinner, Table } from 'react-bootstrap'
import { Link, useSearchParams } from 'react-router-dom'
import { getApiError } from '../../../shared/api/client'
import { parsePageParam } from '../../../shared/pagination/pageParam'
import { formatDateTime } from '../../../shared/utils/dateTime'
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  JOB_FIELD_LABELS,
  JOB_STATUS_LABELS,
  JOB_STATUS_VARIANTS,
} from '../constants/jobOptions'
import {
  RECRUITER_JOBS_PAGE_SIZE,
  useCloseRecruiterJob,
  usePublishRecruiterJob,
  useRecruiterJobsList,
} from '../hooks/useRecruiterJobs'
import type { Job } from '../types/jobTypes'
import { jobErrorMessage } from '../utils/jobErrorMessage'
import { isJobExpired } from '../utils/jobUtils'

interface ActionFeedback {
  variant: 'success' | 'danger'
  message: string
  jobId?: number
  fieldErrors?: Record<string, string>
}

export function RecruiterJobsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePageParam(searchParams.get('page'), RECRUITER_JOBS_PAGE_SIZE)
  const detailSearch = page > 0 ? `?page=${page}` : ''
  const jobsQuery = useRecruiterJobsList(page)
  const publishJob = usePublishRecruiterJob()
  const closeJob = useCloseRecruiterJob()

  const [feedback, setFeedback] = useState<ActionFeedback | null>(null)
  const [pendingActionJobId, setPendingActionJobId] = useState<number | null>(null)
  const [jobToClose, setJobToClose] = useState<Job | null>(null)

  const goToPage = (nextPage: number) => {
    const params = new URLSearchParams(searchParams)
    if (nextPage <= 0) {
      params.delete('page')
    } else {
      params.set('page', String(nextPage))
    }
    setSearchParams(params)
  }

  const handlePublish = async (job: Job) => {
    setFeedback(null)
    setPendingActionJobId(job.jobId)
    try {
      await publishJob.mutateAsync(job.jobId)
      setFeedback({ variant: 'success', message: `"${job.title}" is now published.` })
    } catch (error) {
      const apiError = getApiError(error)
      setFeedback({
        variant: 'danger',
        message: jobErrorMessage(error),
        jobId: apiError?.code === 'JOB_NOT_READY' ? job.jobId : undefined,
        fieldErrors: apiError?.fieldErrors,
      })
    } finally {
      setPendingActionJobId(null)
    }
  }

  const handleConfirmClose = async () => {
    if (!jobToClose) return
    const target = jobToClose
    setFeedback(null)
    setPendingActionJobId(target.jobId)
    try {
      await closeJob.mutateAsync(target.jobId)
      setJobToClose(null)
      setFeedback({ variant: 'success', message: `"${target.title}" has been closed.` })
    } catch (error) {
      setJobToClose(null)
      setFeedback({ variant: 'danger', message: jobErrorMessage(error) })
    } finally {
      setPendingActionJobId(null)
    }
  }

  return (
    <section className="page-card" aria-labelledby="recruiter-jobs-heading">
      <div className="page-header">
        <div>
          <h1 id="recruiter-jobs-heading">My job postings</h1>
          <p className="page-subtitle">Create drafts, publish open rounds, and close positions when recruiting ends.</p>
        </div>
        <Link className="btn btn-primary" to="/recruiter/jobs/new">Create job</Link>
      </div>

      {feedback && (
        <Alert variant={feedback.variant} dismissible onClose={() => setFeedback(null)}>
          <div>{feedback.message}</div>
          {feedback.fieldErrors && Object.keys(feedback.fieldErrors).length > 0 && (
            <ul className="mb-1 mt-2">
              {Object.entries(feedback.fieldErrors).map(([field, message]) => (
                <li key={field}>
                  <strong>{JOB_FIELD_LABELS[field] ?? field}:</strong> {message}
                </li>
              ))}
            </ul>
          )}
          {feedback.jobId !== undefined && (
            <div className="mt-2">
              <Link to={`/recruiter/jobs/${feedback.jobId}${detailSearch}`}>Open draft to complete</Link>
            </div>
          )}
        </Alert>
      )}

      {jobsQuery.isPending ? (
        <div className="py-4 text-center" role="status">
          <Spinner as="span" size="sm" className="me-2" aria-hidden="true" /> Loading job postings…
        </div>
      ) : jobsQuery.isError ? (
        <Alert variant="warning">
          <p className="mb-2">{jobErrorMessage(jobsQuery.error, 'Could not load your job postings.')}</p>
          <Button variant="outline-dark" size="sm" disabled={jobsQuery.isFetching} onClick={() => void jobsQuery.refetch()}>
            {jobsQuery.isFetching ? 'Loading…' : 'Try again'}
          </Button>
        </Alert>
      ) : jobsQuery.data.items.length === 0 ? (
        <div className="empty-state">
          <p className="mb-3">
            {page > 0 ? 'No job postings on this page.' : 'You have not created any job postings yet.'}
          </p>
          {page > 0 ? (
            <Button variant="outline-primary" onClick={() => goToPage(0)}>Back to first page</Button>
          ) : (
            <Link className="btn btn-primary" to="/recruiter/jobs/new">Create your first job</Link>
          )}
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <Table hover className="align-middle mb-3">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Location</th>
                  <th>Role details</th>
                  <th>Deadline</th>
                  <th>Updated</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobsQuery.data.items.map((job) => {
                  const expired = isJobExpired(job)
                  const isBusy = pendingActionJobId === job.jobId
                  return (
                    <tr key={job.jobId}>
                      <td>
                        <Link className="fw-semibold text-decoration-none" to={`/recruiter/jobs/${job.jobId}${detailSearch}`}>
                          {job.title}
                        </Link>
                        <div className="text-muted small">#{job.jobId}</div>
                      </td>
                      <td>
                        <Badge bg={JOB_STATUS_VARIANTS[job.status]}>{JOB_STATUS_LABELS[job.status]}</Badge>
                        {expired && (
                          <Badge bg="warning" text="dark" className="ms-1">Expired</Badge>
                        )}
                      </td>
                      <td>{job.location ?? '—'}</td>
                      <td className="small">
                        <div>{job.experienceLevel ? EXPERIENCE_LEVEL_LABELS[job.experienceLevel] : '—'}</div>
                        <div className="text-muted">
                          {job.employmentType ? EMPLOYMENT_TYPE_LABELS[job.employmentType] : '—'}
                        </div>
                      </td>
                      <td className="small">{formatDateTime(job.deadlineAt)}</td>
                      <td className="small">{formatDateTime(job.updatedAt)}</td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-2">
                          <Link
                            className="btn btn-sm btn-outline-secondary"
                            to={`/recruiter/jobs/${job.jobId}${detailSearch}`}
                          >
                            {job.status === 'DRAFT' ? 'Edit' : 'View'}
                          </Link>
                          {job.status === 'DRAFT' && (
                            <Button
                              size="sm"
                              variant="success"
                              disabled={isBusy}
                              onClick={() => void handlePublish(job)}
                            >
                              {isBusy ? 'Publishing…' : 'Publish'}
                            </Button>
                          )}
                          {job.status === 'PUBLISHED' && (
                            <Button
                              size="sm"
                              variant="outline-danger"
                              disabled={isBusy}
                              onClick={() => setJobToClose(job)}
                            >
                              {isBusy ? 'Closing…' : 'Close'}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </Table>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <span className="text-muted small">
              Showing page {jobsQuery.data.page + 1} of {Math.max(jobsQuery.data.totalPages, 1)} ({jobsQuery.data.totalItems} total)
            </span>
            {jobsQuery.data.totalPages > 1 && (
              <Pagination className="mb-0">
                <Pagination.Prev disabled={page <= 0} onClick={() => goToPage(page - 1)} />
                <Pagination.Item active>{page + 1}</Pagination.Item>
                <Pagination.Next disabled={page + 1 >= jobsQuery.data.totalPages} onClick={() => goToPage(page + 1)} />
              </Pagination>
            )}
          </div>
        </>
      )}

      <Modal
        show={jobToClose !== null}
        onHide={() => { if (!closeJob.isPending) setJobToClose(null) }}
        backdrop={closeJob.isPending ? 'static' : true}
        keyboard={!closeJob.isPending}
        centered
      >
        <Modal.Header closeButton={!closeJob.isPending}>
          <Modal.Title>Close job posting</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-2">
            Close <strong>{jobToClose?.title}</strong>?
          </p>
          <p className="text-muted small mb-0">
            Closed jobs stop accepting new applications and cannot be reopened. Existing applications can still be
            reviewed and updated.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" disabled={closeJob.isPending} onClick={() => setJobToClose(null)}>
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
