import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Alert, Button, Col, Form, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { getApiError } from '../../shared/api/client'
import {
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from './jobTypes'
import type { EmploymentType, ExperienceLevel, Job, JobDraftPayload } from './jobTypes'
import { jobErrorMessage } from './recruiterJobsApi'

const SALARY_PATTERN = /^\d{1,15}$/

const optionalSalary = z.string().trim().refine(
  (value) => value === '' || SALARY_PATTERN.test(value),
  'Enter a whole number in VND (0 or greater, up to 15 digits).',
)

const jobFormSchema = z.object({
  title: z.string().trim().min(1, 'Enter a job title.').max(200, 'Use at most 200 characters.'),
  description: z.string().max(16_383, 'Use at most 16,383 characters.'),
  requirements: z.string().max(16_383, 'Use at most 16,383 characters.'),
  requiredSkills: z.string().max(16_383, 'Use at most 16,383 characters.'),
  location: z.string().max(150, 'Use at most 150 characters.'),
  experienceLevel: z.enum(['', 'ENTRY_LEVEL', 'MID_LEVEL', 'SENIOR']),
  employmentType: z.enum(['', 'FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP']),
  salaryMin: optionalSalary,
  salaryMax: optionalSalary,
  deadlineAt: z.string().trim().refine((value) => {
    if (!value) return true
    const parsed = new Date(value)
    if (Number.isNaN(parsed.getTime())) return false
    const year = parsed.getUTCFullYear()
    return year >= 1000 && year <= 9999
  }, 'Enter a valid date and time.'),
}).superRefine((values, ctx) => {
  if (values.salaryMin !== '' && values.salaryMax !== '') {
    const min = BigInt(values.salaryMin)
    const max = BigInt(values.salaryMax)
    if (min > max) {
      ctx.addIssue({
        code: 'custom',
        path: ['salaryMax'],
        message: 'Maximum salary must be at least the minimum salary.',
      })
    }
  }
})

export type JobFormValues = z.infer<typeof jobFormSchema>

const KNOWN_FIELDS = new Set<keyof JobFormValues>([
  'title',
  'description',
  'requirements',
  'requiredSkills',
  'location',
  'experienceLevel',
  'employmentType',
  'salaryMin',
  'salaryMax',
  'deadlineAt',
])

function initialValues(job?: Job): JobFormValues {
  return {
    title: job?.title ?? '',
    description: job?.description ?? '',
    requirements: job?.requirements ?? '',
    requiredSkills: job?.requiredSkills ?? '',
    location: job?.location ?? '',
    experienceLevel: job?.experienceLevel ?? '',
    employmentType: job?.employmentType ?? '',
    salaryMin: job?.salaryMin !== null && job?.salaryMin !== undefined ? String(job.salaryMin) : '',
    salaryMax: job?.salaryMax !== null && job?.salaryMax !== undefined ? String(job.salaryMax) : '',
    deadlineAt: toDateTimeLocalValue(job?.deadlineAt ?? null),
  }
}

function toNullIfBlank(value: string) {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function toPayload(values: JobFormValues): JobDraftPayload {
  return {
    title: values.title.trim(),
    description: toNullIfBlank(values.description),
    requirements: toNullIfBlank(values.requirements),
    requiredSkills: toNullIfBlank(values.requiredSkills),
    location: toNullIfBlank(values.location),
    experienceLevel: (values.experienceLevel || null) as ExperienceLevel | null,
    employmentType: (values.employmentType || null) as EmploymentType | null,
    salaryMin: values.salaryMin ? Number(values.salaryMin) : null,
    salaryMax: values.salaryMax ? Number(values.salaryMax) : null,
    deadlineAt: fromDateTimeLocalValue(values.deadlineAt),
  }
}

interface JobFormProps {
  job?: Job
  submitLabel: string
  submittingLabel: string
  externalFieldErrors?: Record<string, string>
  onDirtyChange?: (isDirty: boolean) => void
  onSubmit: (payload: JobDraftPayload) => Promise<void>
}

export function JobForm({
  job,
  submitLabel,
  submittingLabel,
  externalFieldErrors,
  onDirtyChange,
  onSubmit,
}: JobFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: initialValues(job),
  })

  useEffect(() => {
    onDirtyChange?.(isDirty)
  }, [isDirty, onDirtyChange])

  const fieldError = (name: keyof JobFormValues) => errors[name]?.message ?? externalFieldErrors?.[name]

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(toPayload(values))
    } catch (error) {
      const apiError = getApiError(error)
      if (apiError?.fieldErrors) {
        for (const [key, message] of Object.entries(apiError.fieldErrors)) {
          if (KNOWN_FIELDS.has(key as keyof JobFormValues)) {
            setError(key as keyof JobFormValues, { message })
          }
        }
      }
      setError('root.server', { message: jobErrorMessage(error) })
    }
  })

  return (
    <Form noValidate onSubmit={submit}>
      {errors.root?.server && <Alert variant="danger">{errors.root.server.message}</Alert>}

      <Form.Group className="mb-3" controlId="job-title">
        <Form.Label>Job title *</Form.Label>
        <Form.Control
          type="text"
          maxLength={200}
          placeholder="e.g. Backend Java Engineer"
          isInvalid={!!fieldError('title')}
          {...register('title')}
        />
        <Form.Control.Feedback type="invalid">{fieldError('title')}</Form.Control.Feedback>
        <Form.Text muted>Only title is required to save a draft.</Form.Text>
      </Form.Group>

      <Row className="g-3 mb-3">
        <Col md={4}>
          <Form.Group controlId="job-location">
            <Form.Label>Location</Form.Label>
            <Form.Control
              type="text"
              maxLength={150}
              placeholder="e.g. Ho Chi Minh City (Hybrid)"
              isInvalid={!!fieldError('location')}
              {...register('location')}
            />
            <Form.Control.Feedback type="invalid">{fieldError('location')}</Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group controlId="job-experience-level">
            <Form.Label>Experience level</Form.Label>
            <Form.Select isInvalid={!!fieldError('experienceLevel')} {...register('experienceLevel')}>
              <option value="">Not specified</option>
              {EXPERIENCE_LEVELS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">{fieldError('experienceLevel')}</Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group controlId="job-employment-type">
            <Form.Label>Employment type</Form.Label>
            <Form.Select isInvalid={!!fieldError('employmentType')} {...register('employmentType')}>
              <option value="">Not specified</option>
              {EMPLOYMENT_TYPES.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">{fieldError('employmentType')}</Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Row className="g-3 mb-3">
        <Col md={4}>
          <Form.Group controlId="job-salary-min">
            <Form.Label>Minimum salary (VND/month)</Form.Label>
            <Form.Control
              type="text"
              inputMode="numeric"
              placeholder="e.g. 15000000"
              isInvalid={!!fieldError('salaryMin')}
              {...register('salaryMin')}
            />
            <Form.Control.Feedback type="invalid">{fieldError('salaryMin')}</Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group controlId="job-salary-max">
            <Form.Label>Maximum salary (VND/month)</Form.Label>
            <Form.Control
              type="text"
              inputMode="numeric"
              placeholder="e.g. 25000000"
              isInvalid={!!fieldError('salaryMax')}
              {...register('salaryMax')}
            />
            <Form.Control.Feedback type="invalid">{fieldError('salaryMax')}</Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group controlId="job-deadline">
            <Form.Label>Application deadline</Form.Label>
            <Form.Control
              type="datetime-local"
              isInvalid={!!fieldError('deadlineAt')}
              {...register('deadlineAt')}
            />
            <Form.Control.Feedback type="invalid">{fieldError('deadlineAt')}</Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-3" controlId="job-description">
        <Form.Label>Description</Form.Label>
        <Form.Control
          as="textarea"
          rows={4}
          maxLength={16_383}
          placeholder="Role overview, responsibilities, and team context."
          isInvalid={!!fieldError('description')}
          {...register('description')}
        />
        <Form.Control.Feedback type="invalid">{fieldError('description')}</Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3" controlId="job-requirements">
        <Form.Label>Requirements</Form.Label>
        <Form.Control
          as="textarea"
          rows={4}
          maxLength={16_383}
          placeholder="Qualifications, experience, and expectations."
          isInvalid={!!fieldError('requirements')}
          {...register('requirements')}
        />
        <Form.Control.Feedback type="invalid">{fieldError('requirements')}</Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-4" controlId="job-required-skills">
        <Form.Label>Required skills</Form.Label>
        <Form.Control
          as="textarea"
          rows={2}
          maxLength={16_383}
          placeholder="e.g. Java, Spring Boot, MySQL, REST APIs"
          isInvalid={!!fieldError('requiredSkills')}
          {...register('requiredSkills')}
        />
        <Form.Control.Feedback type="invalid">{fieldError('requiredSkills')}</Form.Control.Feedback>
        <Form.Text muted>Optional plain text list used for public keyword search.</Form.Text>
      </Form.Group>

      <div className="d-flex gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? submittingLabel : submitLabel}
        </Button>
      </div>
    </Form>
  )
}
