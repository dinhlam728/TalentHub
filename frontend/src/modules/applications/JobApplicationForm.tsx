import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Form } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { getApiError } from '../../shared/api/client'
import { optionalWebUrl } from '../../shared/validation/webUrl'
import { useCandidateProfile } from '../profile/useCandidateProfile'
import { useSubmitApplication } from './useCandidateApplications'

const applicationSchema = z.object({
  cvUrl: optionalWebUrl(true).min(1, 'Enter a CV link.'),
})

const requiredFields = [
  ['fullName', 'full name'],
  ['contactEmail', 'contact email'],
  ['professionalTitle', 'professional title'],
] as const

export function JobApplicationForm({ jobId }: { jobId: number }) {
  const profile = useCandidateProfile()
  const application = useSubmitApplication(jobId)
  const { register, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(applicationSchema),
    values: { cvUrl: profile.data?.cvUrl ?? '' },
    resetOptions: { keepDirtyValues: true },
  })

  const error = getApiError(application.error)
  if (application.isSuccess) {
    return (
      <Alert variant="success" className="mb-0" role="status">
        Application submitted.{' '}
        <Link className="alert-link" to={`/candidate/applications/${application.data.id}`}>
          View application #{application.data.id}
        </Link>
      </Alert>
    )
  }
  if (error?.code === 'ALREADY_APPLIED') {
    return (
      <Alert variant="info" className="mb-0">
        You have already applied to this job. Each posting allows only one application, even after withdrawal or rejection.
      </Alert>
    )
  }
  if (error?.code === 'JOB_NOT_ACCEPTING_APPLICATIONS' || error?.code === 'JOB_NOT_FOUND') {
    return <Alert variant="warning" className="mb-0">This job is no longer accepting applications.</Alert>
  }
  if (profile.isPending) return <p role="status" className="mb-0">Loading your profile…</p>
  if (profile.isError && profile.data === undefined) {
    return (
      <Alert variant="warning" className="mb-0">
        Could not load your profile.{' '}
        <Button size="sm" variant="outline-dark" disabled={profile.isFetching}
          onClick={() => void profile.refetch()}>Try again</Button>
      </Alert>
    )
  }

  const incomplete = error?.code === 'PROFILE_INCOMPLETE'
  const missing = requiredFields
    .filter(([key]) => incomplete ? error.fieldErrors?.[key] : !profile.data?.[key]?.trim())
    .map(([, label]) => label)
  if (missing.length > 0 || incomplete) {
    return (
      <Alert variant="warning" className="mb-0">
        <Link className="alert-link" to="/candidate/profile">Complete your profile</Link> before applying.
        {missing.length > 0 && <> Please add your {new Intl.ListFormat('en').format(missing)}.</>}
      </Alert>
    )
  }

  const submit = handleSubmit(({ cvUrl }) => {
    application.mutate(cvUrl, {
      onError: (cause) => {
        const message = getApiError(cause)?.fieldErrors?.cvUrl
        if (message) setError('cvUrl', { message })
      },
    })
  })

  return (
    <Form noValidate onSubmit={submit} aria-labelledby="apply-heading">
      <h2 id="apply-heading" className="detail-section-heading">Apply for this job</h2>
      <p className="small text-body-secondary">
        The recruiter will receive your <Link to="/candidate/profile">current profile</Link> and the CV link below.
        Changing this link only affects this application.
      </p>
      {application.isError && !error?.fieldErrors?.cvUrl && (
        <Alert variant="danger">{error?.message ?? 'Could not submit your application. Please try again.'}</Alert>
      )}
      <Form.Group controlId="application-cvUrl" className="mb-3">
        <Form.Label>CV link (required)</Form.Label>
        <Form.Control type="url" required placeholder="https://…" {...register('cvUrl')}
          disabled={application.isPending} isInvalid={Boolean(errors.cvUrl)} aria-invalid={Boolean(errors.cvUrl)}
          aria-describedby={errors.cvUrl ? 'cv-error' : 'cv-hint'} />
        <Form.Control.Feedback type="invalid" id="cv-error" role="alert">{errors.cvUrl?.message}</Form.Control.Feedback>
        <Form.Text id="cv-hint">Use an HTTPS link the recruiter can open.</Form.Text>
      </Form.Group>
      <p className="small mb-2">You can apply only once per posting, even if you withdraw.</p>
      <Button type="submit" disabled={application.isPending}>
        {application.isPending ? 'Submitting…' : 'Submit application'}
      </Button>
    </Form>
  )
}
