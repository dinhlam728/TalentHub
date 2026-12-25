import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { Alert, Button, Col, Form, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { getApiError } from '../../../shared/api/client'
import { useSaveCandidateProfile } from '../hooks/useCandidateProfile'
import { profileSchema, type ProfileFormValues } from '../schemas/profileSchema'
import type { CandidateProfile, ProfilePayload } from '../types/profileTypes'
import { SkillPicker } from './SkillPicker'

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

export function ProfileForm({ profile }: { profile: CandidateProfile | null }) {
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
