import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { Alert, Button, Col, Form, Row, Spinner } from 'react-bootstrap'
import { Controller, useForm } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { getApiError } from '../../shared/api/client'
import type { CandidateProfile, ProfilePayload } from './candidateProfileApi'
import { SKILLS_PAGE_SIZE, useCandidateProfile, useProfileSkills, useSaveCandidateProfile } from './useCandidateProfile'

function textField(max: number) {
  return z.string().trim().max(max, `Use at most ${max.toLocaleString('en-US')} characters.`)
}

function optionalWebUrl(httpsOnly: boolean) {
  return textField(2048).refine((value) => {
    if (!value) return true
    if (!/^https?:\/\//i.test(value)) return false
    try {
      const url = new URL(value)
      return (url.protocol === 'https:' || (!httpsOnly && url.protocol === 'http:'))
        && !url.username && !url.password
    } catch {
      return false
    }
  }, httpsOnly ? 'Enter a valid HTTPS link.' : 'Enter a valid HTTP or HTTPS link.')
}

const profileSchema = z.object({
  fullName: textField(120),
  contactEmail: textField(254).refine((value) => !value || z.email().safeParse(value).success, 'Enter a valid email address.'),
  professionalTitle: textField(120),
  phone: textField(32),
  summary: textField(16_383),
  experience: textField(16_383),
  education: textField(16_383),
  cvUrl: optionalWebUrl(true),
  portfolioUrl: optionalWebUrl(false),
  skillIds: z.array(z.number().int().positive()),
})

type ProfileFormValues = z.infer<typeof profileSchema>

const sections: { title: string; fields: {
  name: Exclude<keyof ProfileFormValues, 'skillIds'>
  label: string
  type?: string
  autoComplete?: string
  multiline?: boolean
  hint?: string
}[] }[] = [
  {
    title: 'Personal details',
    fields: [
      { name: 'fullName', label: 'Full name (required to apply)', autoComplete: 'name' },
      { name: 'contactEmail', label: 'Contact email (required to apply)', type: 'email', autoComplete: 'email' },
      { name: 'professionalTitle', label: 'Professional title (required to apply)', autoComplete: 'organization-title' },
      { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel' },
    ],
  },
  {
    title: 'Background',
    fields: [
      { name: 'summary', label: 'Summary', multiline: true },
      { name: 'experience', label: 'Experience', multiline: true },
      { name: 'education', label: 'Education', multiline: true },
    ],
  },
  {
    title: 'Links',
    fields: [
      { name: 'cvUrl', label: 'CV link', type: 'url', hint: 'Optional. Use an HTTPS link.' },
      { name: 'portfolioUrl', label: 'Portfolio link', type: 'url' },
    ],
  },
]

function formValues(profile: CandidateProfile | null): ProfileFormValues {
  return {
    fullName: profile?.fullName ?? '',
    contactEmail: profile?.contactEmail ?? '',
    professionalTitle: profile?.professionalTitle ?? '',
    phone: profile?.phone ?? '',
    summary: profile?.summary ?? '',
    experience: profile?.experience ?? '',
    education: profile?.education ?? '',
    cvUrl: profile?.cvUrl ?? '',
    portfolioUrl: profile?.portfolioUrl ?? '',
    skillIds: profile?.skillIds ?? [],
  }
}

function toPayload(values: ProfileFormValues): ProfilePayload {
  return {
    fullName: values.fullName || null,
    contactEmail: values.contactEmail || null,
    professionalTitle: values.professionalTitle || null,
    phone: values.phone || null,
    summary: values.summary || null,
    experience: values.experience || null,
    education: values.education || null,
    cvUrl: values.cvUrl || null,
    portfolioUrl: values.portfolioUrl || null,
    skillIds: values.skillIds,
  }
}

function SkillPicker({ control }: { control: Control<ProfileFormValues> }) {
  const [params, setParams] = useSearchParams()
  const requestedPage = Number(params.get('skillPage') ?? '0')
  const page = Number.isInteger(requestedPage) && requestedPage >= 0
    && requestedPage * SKILLS_PAGE_SIZE <= 2_147_483_647 ? requestedPage : 0
  const skills = useProfileSkills(page)
  const catalog = skills.data

  function setPage(nextPage: number) {
    const next = new URLSearchParams(params)
    if (nextPage === 0) next.delete('skillPage')
    else next.set('skillPage', String(nextPage))
    setParams(next)
  }

  return (
    <fieldset className="mb-4">
      <legend className="detail-section-heading mb-2">Skills</legend>
      <Controller name="skillIds" control={control} render={({ field, fieldState }) => (
        <>
          <p className="text-body-secondary mb-2" role="status">{field.value.length} selected</p>
          {skills.isPending && <p role="status">Loading skills…</p>}
          {skills.isError && (
            <Alert variant="warning" className="mb-2">
              Could not load skills.{' '}
              <Button type="button" size="sm" variant="outline-dark" disabled={skills.isFetching}
                onClick={() => void skills.refetch()}>Try again</Button>
            </Alert>
          )}
          {catalog && (
            <>
              {catalog.items.length === 0 && <p className="text-body-secondary">No skills on this page.</p>}
              <Row xs={1} sm={2} lg={3} className="g-2">
                {catalog.items.map((skill) => (
                  <Col key={skill.id}>
                    <Form.Check id={`profile-skill-${skill.id}`} label={skill.name}
                      checked={field.value.includes(skill.id)} onBlur={field.onBlur}
                      onChange={(event) => field.onChange(event.currentTarget.checked
                        ? [...field.value, skill.id]
                        : field.value.filter((id) => id !== skill.id))} />
                  </Col>
                ))}
              </Row>
              {(page > 0 || catalog.totalPages > 1) && (
                <div className="d-flex flex-wrap align-items-center gap-2 mt-3" aria-label="Skills pages">
                  <Button type="button" size="sm" variant="outline-secondary" disabled={page === 0}
                    onClick={() => setPage(catalog.items.length === 0 ? 0 : page - 1)}>Previous</Button>
                  <span className="small">Page {page + 1}</span>
                  <Button type="button" size="sm" variant="outline-secondary" disabled={page + 1 >= catalog.totalPages}
                    onClick={() => setPage(page + 1)}>Next</Button>
                </div>
              )}
            </>
          )}
          {fieldState.error && <p className="text-danger small mt-2" role="alert">{fieldState.error.message}</p>}
        </>
      )} />
    </fieldset>
  )
}

function ProfileForm({ profile }: { profile: CandidateProfile | null }) {
  const save = useSaveCandidateProfile()
  const lastLoadedProfile = useRef(profile)
  const { register, control, handleSubmit, reset, setError, formState: { errors, isDirty, isSubmitting } } =
    useForm<ProfileFormValues>({ resolver: zodResolver(profileSchema), defaultValues: formValues(profile) })

  useEffect(() => {
    if (profile !== lastLoadedProfile.current && !isDirty && !isSubmitting) {
      lastLoadedProfile.current = profile
      reset(formValues(profile))
    }
  }, [profile, isDirty, isSubmitting, reset])

  const submit = handleSubmit(async (values) => {
    try {
      reset(formValues(await save.mutateAsync(toPayload(values))))
    } catch (error) {
      const apiError = getApiError(error)
      setError('root.save', { message: apiError?.message ?? 'Could not save your profile. Please try again.' })
      for (const [field, message] of Object.entries(apiError?.fieldErrors ?? {})) {
        if (Object.hasOwn(values, field)) setError(field as keyof ProfileFormValues, { message })
      }
    }
  })

  return (
    <Form noValidate onSubmit={submit}>
      {errors.root?.save && <Alert variant="danger">{errors.root.save.message}</Alert>}
      {save.isSuccess && !isDirty && <Alert variant="success" role="status">Profile saved.</Alert>}
      <fieldset disabled={isSubmitting}>
        {sections.map(({ title, fields }) => (
          <fieldset key={title} className="mb-4">
            <legend className="detail-section-heading mb-3">{title}</legend>
            <Row className="g-3">
              {fields.map(({ name, label, type, autoComplete, multiline, hint }) => {
                const error = errors[name]
                const inputProps = {
                  isInvalid: Boolean(error),
                  'aria-invalid': Boolean(error),
                  'aria-describedby': error ? `profile-${name}-error` : hint ? `profile-${name}-hint` : undefined,
                  ...register(name),
                }
                return (
                  <Col key={name} xs={12} md={multiline ? 12 : 6}>
                    <Form.Group controlId={`profile-${name}`}>
                      <Form.Label>{label}</Form.Label>
                      {multiline ? <Form.Control as="textarea" rows={3} {...inputProps} />
                        : <Form.Control type={type} autoComplete={autoComplete} {...inputProps} />}
                      <Form.Control.Feedback id={`profile-${name}-error`} type="invalid">{error?.message}</Form.Control.Feedback>
                      {hint && !error && <Form.Text id={`profile-${name}-hint`}>{hint}</Form.Text>}
                    </Form.Group>
                  </Col>
                )
              })}
            </Row>
          </fieldset>
        ))}
        <SkillPicker control={control} />
        <Button type="submit" disabled={isSubmitting || (profile !== null && !isDirty)}>
          {isSubmitting ? 'Saving…' : 'Save profile'}
        </Button>
      </fieldset>
    </Form>
  )
}

export function CandidateProfilePage() {
  const profile = useCandidateProfile()

  return (
    <Row className="justify-content-center">
      <Col xl={9}>
        <section className="page-card" aria-labelledby="profile-heading">
          <header className="page-header">
            <div>
              <h1 id="profile-heading">My profile</h1>
              <p className="page-subtitle">You can save an incomplete profile and finish it later.</p>
            </div>
          </header>
          {profile.data !== undefined ? <ProfileForm profile={profile.data} /> : profile.isPending ? (
            <p role="status"><Spinner as="span" size="sm" className="me-2" aria-hidden="true" />Loading profile…</p>
          ) : (
            <Alert variant="warning">
              Could not load your profile.{' '}
              <Button size="sm" variant="outline-dark" disabled={profile.isFetching}
                onClick={() => void profile.refetch()}>Try again</Button>
            </Alert>
          )}
        </section>
      </Col>
    </Row>
  )
}
