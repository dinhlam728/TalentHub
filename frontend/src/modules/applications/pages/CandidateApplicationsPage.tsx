import { Alert, Badge, Button, Spinner, Table } from 'react-bootstrap'
import { Link, useSearchParams } from 'react-router-dom'
import { formatDateTime } from '../../../shared/utils/dateTime'
import { ApplicationPagination } from '../components/ApplicationPagination'
import { APPLICATION_STATUS_LABELS } from '../constants/applicationConstants'
import { useCandidateApplications } from '../hooks/useCandidateApplications'
import { parseApplicationPage } from '../utils/applicationUtils'

export function CandidateApplicationsPage() {
  const [params, setParams] = useSearchParams()
  const page = parseApplicationPage(params.get('page'))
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
          <ApplicationPagination page={result.page} totalPages={result.totalPages} totalItems={result.totalItems}
            onPageChange={goToPage} />
        </>
      )}
    </section>
  )
}
