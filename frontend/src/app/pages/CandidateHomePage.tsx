import { Link } from 'react-router-dom'
import type { Account } from '../../modules/auth/types/authTypes'

export function CandidateHomePage({ account }: { account: Account }) {
  return (
    <section className="workspace-card" aria-labelledby="workspace-heading">
      <h1 id="workspace-heading">Candidate home</h1>
      <p className="mb-3">Signed in as <strong>{account.email}</strong></p>
      <div className="d-flex flex-wrap gap-2">
        <Link className="btn btn-primary" to="/candidate/profile">My profile</Link>
        <Link className="btn btn-outline-primary" to="/candidate/applications">My applications</Link>
        <Link className="btn btn-outline-primary" to="/jobs">Browse open jobs</Link>
      </div>
    </section>
  )
}
