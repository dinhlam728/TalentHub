import { useState } from 'react'
import { Alert, Badge, Button, Modal, Spinner } from 'react-bootstrap'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getApiError } from '../../shared/api/client'
import { formatDateTime } from '../jobs/jobTypes'
import { ApplicationSnapshot } from './ApplicationSnapshot'
import { APPLICATION_STATUS_LABELS, canWithdraw } from './applicationTypes'
import { useCandidateApplication, useWithdrawApplication } from './useCandidateApplications'

function ApplicationDetail({ id, backTo }: { id: number; backTo: string }) {
  const query = useCandidateApplication(id)
  const withdraw = useWithdrawApplication(id)
  const [showConfirm, setShowConfirm] = useState(false)
  const errorCode = getApiError(withdraw.error)?.code
  const application = query.data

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
  if (!application) return null

  function closeConfirm() {
    if (!withdraw.isPending) setShowConfirm(false)
  }

  return (
    <section className="page-card" aria-labelledby="application-heading">
      <div className="page-header">
        <div>
          <h1 id="application-heading">Application #{application.id}</h1>
          <p className="page-subtitle mb-2">Job #{application.jobId} · Applied {formatDateTime(application.appliedAt)}</p>
          <Badge bg="secondary">{APPLICATION_STATUS_LABELS[application.status]}</Badge>
        </div>
        <Link className="btn btn-outline-secondary" to={backTo}>Back to applications</Link>
      </div>
      {withdraw.isSuccess && <Alert variant="success" role="status">Application withdrawn.</Alert>}
      {withdraw.isError && (
        <Alert variant="warning">
          {errorCode === 'INVALID_APPLICATION_STATE'
            ? 'The application’s status changed. It can no longer be withdrawn.'
            : 'Could not withdraw your application. Please try again.'}
        </Alert>
      )}
      {canWithdraw(application.status) && !withdraw.isSuccess && (
        <Button variant="outline-danger" disabled={withdraw.isPending || errorCode === 'INVALID_APPLICATION_STATE'}
          onClick={() => setShowConfirm(true)}>Withdraw application</Button>
      )}

      <section className="border-top pt-4 mt-4" aria-labelledby="history-heading">
        <h2 id="history-heading" className="h5">Status history</h2>
        {application.history.length === 0 ? <p className="mb-0">No status changes recorded.</p> : (
          <ol className="list-group list-group-flush">
            {application.history.map((event) => (
              <li key={event.id} className="list-group-item d-flex flex-wrap justify-content-between gap-2 px-0">
                <span>
                  {event.oldStatus === null ? 'Application submitted' :
                    `${APPLICATION_STATUS_LABELS[event.oldStatus]} → ${APPLICATION_STATUS_LABELS[event.newStatus]}`}
                </span>
                <time className="small text-body-secondary" dateTime={event.changedAt}>{formatDateTime(event.changedAt)}</time>
              </li>
            ))}
          </ol>
        )}
      </section>

      <ApplicationSnapshot snapshot={application.profileSnapshot} />

      <Modal show={showConfirm} onHide={closeConfirm} centered
        backdrop={withdraw.isPending ? 'static' : true} keyboard={!withdraw.isPending} aria-labelledby="withdraw-heading">
        <Modal.Header closeButton={!withdraw.isPending}>
          <Modal.Title id="withdraw-heading">Withdraw application?</Modal.Title>
        </Modal.Header>
        <Modal.Body>You can apply only once per job posting. Withdrawal is permanent.</Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" disabled={withdraw.isPending} onClick={closeConfirm}>Cancel</Button>
          <Button variant="danger" disabled={withdraw.isPending || !canWithdraw(application.status)}
            onClick={() => withdraw.mutate(undefined, { onSettled: () => setShowConfirm(false) })}>
            {withdraw.isPending ? 'Withdrawing…' : 'Confirm withdrawal'}
          </Button>
        </Modal.Footer>
      </Modal>
    </section>
  )
}

export function CandidateApplicationDetailPage() {
  const { applicationId } = useParams()
  const { search } = useLocation()
  const backTo = `/candidate/applications${search}`
  const id = Number(applicationId)

  if (!applicationId || !/^\d+$/.test(applicationId) || !Number.isSafeInteger(id) || id <= 0) {
    return (
      <section className="page-card">
        <h1>Application not found</h1>
        <Link className="btn btn-outline-secondary mt-3" to={backTo}>Back to applications</Link>
      </section>
    )
  }
  return <ApplicationDetail key={id} id={id} backTo={backTo} />
}
