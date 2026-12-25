import { useState } from 'react'
import { Alert, Badge, Button, Modal, Spinner } from 'react-bootstrap'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getApiError } from '../../../shared/api/client'
import { formatDateTime } from '../../../shared/utils/dateTime'
import { ApplicationHistory } from '../components/ApplicationHistory'
import { ApplicationSnapshot } from '../components/ApplicationSnapshot'
import { APPLICATION_STATUS_LABELS, RECRUITER_TRANSITIONS } from '../constants/applicationConstants'
import {
  useRecruiterApplication,
  useUpdateRecruiterApplicationStatus,
} from '../hooks/useRecruiterApplications'
import type { RecruiterTargetStatus } from '../types/applicationTypes'
import { parsePositiveId } from '../utils/applicationUtils'

const ACTION_LABELS: Record<RecruiterTargetStatus, string> = {
  SCREENING: 'Move to screening',
  INTERVIEW: 'Move to interview',
  HIRED: 'Mark as hired',
  REJECTED: 'Reject application',
}

function RecruiterApplicationDetail({ id, backTo }: { id: number; backTo: string }) {
  const query = useRecruiterApplication(id)
  const update = useUpdateRecruiterApplicationStatus(id)
  const [target, setTarget] = useState<RecruiterTargetStatus | null>(null)

  if (query.isPending) {
    return (
      <section className="page-card">
        <p role="status"><Spinner as="span" size="sm" className="me-2" aria-hidden="true" />Loading application…</p>
      </section>
    )
  }
  if (query.isError) {
    const notFound = getApiError(query.error)?.code === 'APPLICATION_NOT_FOUND'
    return (
      <section className="page-card">
        <h1>{notFound ? 'Application not found' : 'Could not load application'}</h1>
        <div className="d-flex flex-wrap gap-2 mt-3">
          <Link className="btn btn-outline-secondary" to={backTo}>Back to applications</Link>
          {!notFound && (
            <Button variant="outline-dark" disabled={query.isFetching}
              onClick={() => void query.refetch()}>Try again</Button>
          )}
        </div>
      </section>
    )
  }

  const application = query.data
  const actions = RECRUITER_TRANSITIONS[application.status]
  const canConfirm = target !== null && actions.includes(target)

  function closeConfirm() {
    if (!update.isPending) setTarget(null)
  }

  return (
    <section className="page-card" aria-labelledby="recruiter-application-heading">
      <div className="page-header">
        <div>
          <h1 id="recruiter-application-heading">{application.profileSnapshot.fullName}</h1>
          <p className="page-subtitle mb-2">
            Application #{application.id} ·{' '}
            <Link to={`/recruiter/jobs/${application.jobId}`}>{application.jobTitle} (#{application.jobId})</Link>
            {' '}· Applied {formatDateTime(application.appliedAt)}
          </p>
          <Badge bg="secondary">{APPLICATION_STATUS_LABELS[application.status]}</Badge>
        </div>
        <Link className="btn btn-outline-secondary" to={backTo}>Back to applications</Link>
      </div>
      {update.isSuccess && <Alert variant="success" role="status">Application status updated.</Alert>}
      {update.isError && (
        <Alert variant="warning">
          {getApiError(update.error)?.code === 'INVALID_APPLICATION_STATE'
            ? 'The status changed before your update could be saved. Review the current status and history.'
            : 'Could not update the application status. Please try again.'}
        </Alert>
      )}
      {actions.length > 0 && (
        <div className="d-flex flex-wrap gap-2">
          {actions.map((status) => (
            <Button key={status} variant={status === 'REJECTED' ? 'outline-danger' : 'primary'}
              disabled={update.isPending} onClick={() => setTarget(status)}>
              {ACTION_LABELS[status]}
            </Button>
          ))}
        </div>
      )}

      <ApplicationHistory history={application.history} />
      <ApplicationSnapshot snapshot={application.profileSnapshot} />

      <Modal show={target !== null} onHide={closeConfirm} centered
        backdrop={update.isPending ? 'static' : true} keyboard={!update.isPending} aria-labelledby="status-change-heading">
        <Modal.Header closeButton={!update.isPending}>
          <Modal.Title id="status-change-heading">{target && ACTION_LABELS[target]}?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {update.isPending ? 'Updating application status…' : canConfirm
            ? <>Set this application’s status to <strong>{APPLICATION_STATUS_LABELS[target]}</strong>?</>
            : 'The current status no longer allows this change.'}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" disabled={update.isPending} onClick={closeConfirm}>Cancel</Button>
          <Button variant={target === 'REJECTED' ? 'danger' : 'primary'} disabled={update.isPending || !canConfirm}
            onClick={() => {
              if (canConfirm) update.mutate(target, { onSettled: () => setTarget(null) })
            }}>
            {update.isPending ? 'Updating…' : 'Confirm status change'}
          </Button>
        </Modal.Footer>
      </Modal>
    </section>
  )
}

export function RecruiterApplicationDetailPage() {
  const { applicationId } = useParams()
  const { search } = useLocation()
  const backTo = `/recruiter/applications${search}`
  const id = parsePositiveId(applicationId)

  if (id === null) {
    return (
      <section className="page-card">
        <h1>Application not found</h1>
        <Link className="btn btn-outline-secondary mt-3" to={backTo}>Back to applications</Link>
      </section>
    )
  }
  return <RecruiterApplicationDetail key={id} id={id} backTo={backTo} />
}
