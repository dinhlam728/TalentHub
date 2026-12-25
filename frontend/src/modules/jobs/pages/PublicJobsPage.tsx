import type { FormEvent } from 'react'
import { Alert, Badge, Button, Col, Form, Pagination, Row, Spinner } from 'react-bootstrap'
import { Link, useSearchParams } from 'react-router-dom'
import { parsePageParam } from '../../../shared/pagination/pageParam'
import { formatDateTime } from '../../../shared/utils/dateTime'
import {
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVEL_LABELS,
  EXPERIENCE_LEVELS,
  DEFAULT_PUBLIC_JOB_SORT,
  PUBLIC_JOB_SORT_OPTIONS,
} from '../constants/jobOptions'
import { usePublicJobs } from '../hooks/usePublicJobs'
import type { EmploymentType, ExperienceLevel, PublicJobSearchParams, PublicJobSort } from '../types/jobTypes'
import { jobErrorMessage } from '../utils/jobErrorMessage'
import { formatSalaryRange } from '../utils/jobUtils'

const PAGE_SIZE = 10

const VALID_EXPERIENCE_LEVELS = new Set<string>(EXPERIENCE_LEVELS.map((option) => option.value))
const VALID_EMPLOYMENT_TYPES = new Set<string>(EMPLOYMENT_TYPES.map((option) => option.value))
const VALID_SORTS = new Set<string>(PUBLIC_JOB_SORT_OPTIONS.map((option) => option.value))

function parseSearchParams(searchParams: URLSearchParams): PublicJobSearchParams {
  const rawQ = searchParams.get('q')?.trim() ?? ''
  const rawLocation = searchParams.get('location')?.trim() ?? ''
  const rawLevel = searchParams.get('experienceLevel') ?? ''
  const rawType = searchParams.get('employmentType') ?? ''
  const rawSort = searchParams.get('sort') ?? ''
  const rawPage = searchParams.get('page')

  return {
    q: rawQ || undefined,
    location: rawLocation || undefined,
    experienceLevel: VALID_EXPERIENCE_LEVELS.has(rawLevel) ? (rawLevel as ExperienceLevel) : undefined,
    employmentType: VALID_EMPLOYMENT_TYPES.has(rawType) ? (rawType as EmploymentType) : undefined,
    sort: VALID_SORTS.has(rawSort) ? (rawSort as PublicJobSort) : DEFAULT_PUBLIC_JOB_SORT,
    page: parsePageParam(rawPage, PAGE_SIZE),
    size: PAGE_SIZE,
  }
}

export function PublicJobsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = parseSearchParams(searchParams)
  const jobsQuery = usePublicJobs(filters)
  const detailSearch = searchParams.toString() ? `?${searchParams.toString()}` : ''

  const hasActiveFilters = Boolean(
    filters.q
    || filters.location
    || filters.experienceLevel
    || filters.employmentType
    || filters.sort !== DEFAULT_PUBLIC_JOB_SORT,
  )

  const updateParams = (patch: Partial<Omit<PublicJobSearchParams, 'size'>>, resetPage = true) => {
    const next = new URLSearchParams(searchParams)
    const setOrDelete = (key: string, value: string | undefined) => {
      if (value && value.trim() !== '') {
        next.set(key, value.trim())
      } else {
        next.delete(key)
      }
    }

    if ('q' in patch) setOrDelete('q', patch.q)
    if ('location' in patch) setOrDelete('location', patch.location)
    if ('experienceLevel' in patch) setOrDelete('experienceLevel', patch.experienceLevel)
    if ('employmentType' in patch) setOrDelete('employmentType', patch.employmentType)
    if ('sort' in patch) {
      if (!patch.sort || patch.sort === DEFAULT_PUBLIC_JOB_SORT) {
        next.delete('sort')
      } else {
        next.set('sort', patch.sort)
      }
    }

    if (resetPage) {
      next.delete('page')
    } else if (patch.page !== undefined) {
      if (patch.page <= 0) {
        next.delete('page')
      } else {
        next.set('page', String(patch.page))
      }
    }

    setSearchParams(next)
  }

  const readTextInputs = (form: HTMLFormElement | null) => {
    if (!form) return {}
    const formData = new FormData(form)
    const q = String(formData.get('q') ?? '').trim()
    const location = String(formData.get('location') ?? '').trim()
    return { q: q || undefined, location: location || undefined }
  }

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateParams(readTextInputs(event.currentTarget), true)
  }

  const handleClearFilters = () => {
    setSearchParams({})
  }

  return (
    <section className="page-card" aria-labelledby="public-jobs-heading">
      <div className="page-header">
        <div>
          <h1 id="public-jobs-heading">Open job postings</h1>
          <p className="page-subtitle">Browse currently open positions and filter by role, location, or level.</p>
        </div>
        {jobsQuery.isFetching && !jobsQuery.isPending && (
          <div className="text-muted small d-inline-flex align-items-center" role="status">
            <Spinner as="span" size="sm" className="me-2" aria-hidden="true" /> Updating…
          </div>
        )}
      </div>

      <Form
        key={`${filters.q ?? ''}\0${filters.location ?? ''}`}
        className="filter-panel mb-4"
        onSubmit={handleSearchSubmit}
      >
        <Row className="g-3 align-items-end">
          <Col md={4}>
            <Form.Group controlId="public-jobs-q">
              <Form.Label>Keyword</Form.Label>
              <Form.Control
                type="search"
                name="q"
                maxLength={200}
                defaultValue={filters.q ?? ''}
                placeholder="Title, skills, or description"
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group controlId="public-jobs-location">
              <Form.Label>Location</Form.Label>
              <Form.Control
                type="search"
                name="location"
                maxLength={150}
                defaultValue={filters.location ?? ''}
                placeholder="e.g. Ho Chi Minh City"
              />
            </Form.Group>
          </Col>
          <Col sm={6} md={2}>
            <Form.Group controlId="public-jobs-level">
              <Form.Label>Level</Form.Label>
              <Form.Select
                value={filters.experienceLevel ?? ''}
                onChange={(event) => updateParams({
                  ...readTextInputs(event.currentTarget.form),
                  experienceLevel: (event.target.value || undefined) as ExperienceLevel | undefined,
                })}
              >
                <option value="">All levels</option>
                {EXPERIENCE_LEVELS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col sm={6} md={3}>
            <Form.Group controlId="public-jobs-type">
              <Form.Label>Employment type</Form.Label>
              <Form.Select
                value={filters.employmentType ?? ''}
                onChange={(event) => updateParams({
                  ...readTextInputs(event.currentTarget.form),
                  employmentType: (event.target.value || undefined) as EmploymentType | undefined,
                })}
              >
                <option value="">All types</option>
                {EMPLOYMENT_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col sm={6} md={4}>
            <Form.Group controlId="public-jobs-sort">
              <Form.Label>Sort by</Form.Label>
              <Form.Select
                value={filters.sort}
                onChange={(event) => updateParams({
                  ...readTextInputs(event.currentTarget.form),
                  sort: event.target.value as PublicJobSort,
                })}
              >
                {PUBLIC_JOB_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col sm={6} md={8} className="d-flex flex-wrap gap-2 justify-content-md-end">
            <Button type="submit" variant="primary">Search</Button>
            {hasActiveFilters && (
              <Button type="button" variant="outline-secondary" onClick={handleClearFilters}>
                Clear filters
              </Button>
            )}
          </Col>
        </Row>
      </Form>

      {jobsQuery.isPending ? (
        <div className="py-4 text-center" role="status">
          <Spinner as="span" size="sm" className="me-2" aria-hidden="true" /> Loading open jobs…
        </div>
      ) : jobsQuery.isError ? (
        <Alert variant="warning">
          <p className="mb-2">{jobErrorMessage(jobsQuery.error, 'Could not load open job postings.')}</p>
          <Button variant="outline-dark" size="sm" disabled={jobsQuery.isFetching} onClick={() => void jobsQuery.refetch()}>
            {jobsQuery.isFetching ? 'Loading…' : 'Try again'}
          </Button>
        </Alert>
      ) : jobsQuery.data.items.length === 0 ? (
        <div className="empty-state">
          <p className="mb-3">
            {filters.page > 0
              ? 'No job postings on this page.'
              : hasActiveFilters
                ? 'No open jobs match your current filters.'
                : 'There are no open job postings right now.'}
          </p>
          {filters.page > 0 ? (
            <Button variant="outline-primary" onClick={() => updateParams({ page: 0 }, false)}>
              Back to first page
            </Button>
          ) : hasActiveFilters ? (
            <Button variant="outline-primary" onClick={handleClearFilters}>
              Clear filters
            </Button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="job-list mb-4">
            {jobsQuery.data.items.map((job) => (
              <article key={job.jobId} className="job-list-item">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <h2 className="job-list-title mb-1">
                      <Link className="text-decoration-none" to={`/jobs/${job.jobId}${detailSearch}`}>
                        {job.title}
                      </Link>
                    </h2>
                    <div className="text-muted small">
                      {job.location ?? 'Location not specified'} · {formatSalaryRange(job.salaryMin, job.salaryMax)}
                    </div>
                  </div>
                  <div className="d-flex flex-wrap gap-1">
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
                  </div>
                </div>

                {job.requiredSkills && (
                  <p className="small text-secondary mb-2">
                    <strong>Skills:</strong> {job.requiredSkills}
                  </p>
                )}

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 small text-muted">
                  <div>
                    Published {formatDateTime(job.publishedAt)} · Deadline {formatDateTime(job.deadlineAt)}
                  </div>
                  <Link className="btn btn-sm btn-outline-primary" to={`/jobs/${job.jobId}${detailSearch}`}>
                    View details
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <span className="text-muted small">
              Showing page {jobsQuery.data.page + 1} of {Math.max(jobsQuery.data.totalPages, 1)} ({jobsQuery.data.totalItems} open jobs)
            </span>
            {jobsQuery.data.totalPages > 1 && (
              <Pagination className="mb-0">
                <Pagination.Prev
                  disabled={filters.page <= 0}
                  onClick={() => updateParams({ page: filters.page - 1 }, false)}
                />
                <Pagination.Item active>{filters.page + 1}</Pagination.Item>
                <Pagination.Next
                  disabled={filters.page + 1 >= jobsQuery.data.totalPages}
                  onClick={() => updateParams({ page: filters.page + 1 }, false)}
                />
              </Pagination>
            )}
          </div>
        </>
      )}
    </section>
  )
}
