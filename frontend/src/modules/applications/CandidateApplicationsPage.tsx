import { Alert, Badge, Button, Spinner, Table } from 'react-bootstrap'
import { Link, useSearchParams } from 'react-router-dom'
import { formatDateTime } from '../jobs/jobTypes'
import { APPLICATION_STATUS_LABELS } from './applicationTypes'
import { APPLICATIONS_PAGE_SIZE, useCandidateApplications } from './useCandidateApplications'

function parsePage(raw: string | null) {
  if (!raw || !/^\d+$/.test(raw)) return 0
  const page = Number(raw)
  return page * APPLICATIONS_PAGE_SIZE <= 2_147_483_647 ? page : 0
}

export function CandidateApplicationsPage() {
  const [params, setParams] = useSearchParams()
  const page = parsePage(params.get('page'))
  const applications = useCandidateApplications(page)
  const result = applications.data

  function goToPage(nextPage: number) {
    const next = new URLSearchParams(params)
    if (nextPage === 0) next.delete('page')
    else next.set('page', String(nextPage))
    setParams(next)
  }

  return (
    <section className="page-card" aria-labelledby="applications-heading">
      <div className="page-header">
        <h1 id="applications-heading">My applications</h1>
        <Link className="btn btn-outline-primary" to="/jobs">Browse open jobs</Link>
      </div>
      {applications.isPending ? (
        <p role="status"><Spinner as="span" size="sm" className="me-2" aria-hidden="true" />Loading applications…</p>
      ) : applications.isError ? (
        <Alert variant="warning">
          Could not load your applications.{' '}
          <Button variant="outline-dark" size="sm" disabled={applications.isFetching}
            onClick={() => void applications.refetch()}>Try again</Button>
        </Alert>
      ) : result && result.items.length === 0 ? (
        <div className="empty-state">
          {page === 0 ? 'You have not submitted any applications yet.' : (
            <>
              <p>No applications on this page.</p>
              <Button variant="outline-primary" onClick={() => goToPage(0)}>Back to first page</Button>
            </>
          )}
        </div>
      ) : result && (
        <>
          <Table responsive hover className="align-middle">
            <thead>
              <tr>
                <th scope="col">Job</th>
                <th scope="col">Status</th>
                <th scope="col">Applied</th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((application) => (
                <tr key={application.id}>
                  <td>
                    <Link className="fw-semibold"
                      to={`/candidate/applications/${application.id}${page > 0 ? `?page=${page}` : ''}`}>
                      {application.jobTitle}
                    </Link>
                    <div className="small text-body-secondary">Job #{application.jobId}</div>
                  </td>
                  <td><Badge bg="secondary">{APPLICATION_STATUS_LABELS[application.status]}</Badge></td>
                  <td>{formatDateTime(application.appliedAt)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
          <nav className="d-flex flex-wrap justify-content-between align-items-center gap-2" aria-label="Application pages">
            <span className="small text-body-secondary">
              Page {result.page + 1} of {result.totalPages} ({result.totalItems} total)
            </span>
            {result.totalPages > 1 && (
              <div className="d-flex gap-2">
                <Button variant="outline-secondary" size="sm" disabled={page === 0}
                  onClick={() => goToPage(page - 1)}>Previous</Button>
                <Button variant="outline-secondary" size="sm" disabled={page + 1 >= result.totalPages}
                  onClick={() => goToPage(page + 1)}>Next</Button>
              </div>
            )}
          </nav>
        </>
      )}
    </section>
  )
}
