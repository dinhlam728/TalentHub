import type { FormEvent } from 'react'
import { Alert, Badge, Button, Col, Form, Row, Spinner, Table } from 'react-bootstrap'
import { Link, useSearchParams } from 'react-router-dom'
import { formatDateTime } from '../../../shared/utils/dateTime'
import { ApplicationPagination } from '../components/ApplicationPagination'
import { APPLICATION_STATUS_LABELS } from '../constants/applicationConstants'
import { useRecruiterApplications } from '../hooks/useRecruiterApplications'
import { parseApplicationPage, parseApplicationStatus, parsePositiveId } from '../utils/applicationUtils'

export function RecruiterApplicationsPage() {
  const [params, setParams] = useSearchParams()
  const page = parseApplicationPage(params.get('page'))
  const jobId = parsePositiveId(params.get('jobId')) ?? undefined
  const status = parseApplicationStatus(params.get('status'))
  const { data: result, isPending, isError, isFetching, refetch } = useRecruiterApplications(page, { jobId, status })
  const search = params.toString()

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const next = new URLSearchParams()
    const job = fields.get('jobId')
    const nextStatus = parseApplicationStatus(String(fields.get('status')))
    if (job) next.set('jobId', String(Number(job)))
    if (nextStatus) next.set('status', nextStatus)
    setParams(next)
  }

  function goToPage(nextPage: number) {
    const next = new URLSearchParams(params)
    if (nextPage === 0) next.delete('page')
    else next.set('page', String(nextPage))
    setParams(next)
  }

  return (
    <section className="page-card" aria-labelledby="recruiter-applications-heading">
      <div className="page-header">
        <h1 id="recruiter-applications-heading">Applications</h1>
        <Link className="btn btn-outline-secondary" to="/recruiter/jobs">My jobs</Link>
      </div>
      <Form key={`${jobId ?? ''}-${status ?? ''}`} className="filter-panel mb-4" onSubmit={applyFilters}
        aria-label="Filter applications">
        <Row className="g-3 align-items-end">
          <Col sm={4}>
            <Form.Group controlId="filter-job">
              <Form.Label>Job ID</Form.Label>
              <Form.Control name="jobId" type="number" min={1} max={Number.MAX_SAFE_INTEGER} step={1}
                defaultValue={jobId ?? ''} placeholder="All jobs" />
            </Form.Group>
          </Col>
          <Col sm={4}>
            <Form.Group controlId="filter-status">
              <Form.Label>Status</Form.Label>
              <Form.Select name="status" defaultValue={status ?? ''}>
                <option value="">All statuses</option>
                {Object.entries(APPLICATION_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col sm="auto" className="d-flex flex-wrap gap-2">
            <Button type="submit">Apply filters</Button>
            <Button type="button" variant="outline-secondary" onClick={(event) => {
              event.currentTarget.form?.reset()
              setParams({})
            }}>Clear filters</Button>
          </Col>
        </Row>
      </Form>

      {isPending ? (
        <p role="status"><Spinner as="span" size="sm" className="me-2" aria-hidden="true" />Loading applications…</p>
      ) : isError ? (
        <Alert variant="warning">
          Could not load applications.{' '}
          <Button variant="outline-dark" size="sm" disabled={isFetching} onClick={() => void refetch()}>Try again</Button>
        </Alert>
      ) : result.items.length === 0 ? (
        <div className="empty-state">
          {page === 0 ? 'No applications match your filters.' : (
            <>
              <p>No applications on this page.</p>
              <Button variant="outline-primary" onClick={() => goToPage(0)}>Back to first page</Button>
            </>
          )}
        </div>
      ) : (
        <>
          <Table responsive hover className="align-middle">
            <thead>
              <tr>
                <th scope="col">Candidate</th>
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
                      to={{ pathname: `/recruiter/applications/${application.id}`, search }}>
                      {application.candidateName}
                    </Link>
                  </td>
                  <td>
                    {application.jobTitle}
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
