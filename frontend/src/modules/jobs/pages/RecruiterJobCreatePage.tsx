import { Link, useNavigate } from 'react-router-dom'
import { JobForm } from '../components/JobForm'
import { useCreateRecruiterJob } from '../hooks/useRecruiterJobs'
import type { JobDraftPayload } from '../types/jobTypes'

export function RecruiterJobCreatePage() {
  const navigate = useNavigate()
  const createJob = useCreateRecruiterJob()

  const handleSubmit = async (payload: JobDraftPayload) => {
    const created = await createJob.mutateAsync(payload)
    navigate(`/recruiter/jobs/${created.jobId}`, {
      replace: true,
      state: { notice: 'Draft created. Review details and publish when ready.' },
    })
  }

  return (
    <section className="page-card" aria-labelledby="create-job-heading">
      <div className="page-header">
        <div>
          <h1 id="create-job-heading">Create job posting</h1>
          <p className="page-subtitle">
            New postings start as drafts. You can save now with just a title and complete remaining fields before publishing.
          </p>
        </div>
        <Link className="btn btn-outline-secondary" to="/recruiter/jobs">Back to jobs</Link>
      </div>

      <JobForm
        submitLabel="Save draft"
        submittingLabel="Saving draft…"
        onSubmit={handleSubmit}
      />
    </section>
  )
}
