import { Alert, Button, Col, Form, Row } from 'react-bootstrap'
import { Controller, type Control } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import { parsePageParam } from '../../../shared/pagination/pageParam'
import { SKILLS_PAGE_SIZE, useProfileSkills } from '../hooks/useCandidateProfile'
import type { ProfileFormValues } from '../schemas/profileSchema'

export function SkillPicker({ control }: { control: Control<ProfileFormValues> }) {
  const [params, setParams] = useSearchParams()
  const page = parsePageParam(params.get('skillPage'), SKILLS_PAGE_SIZE)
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
