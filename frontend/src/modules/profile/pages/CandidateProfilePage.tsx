import { Alert, Button, Col, Row, Spinner } from 'react-bootstrap'
import { ProfileForm } from '../components/ProfileForm'
import { useCandidateProfile } from '../hooks/useCandidateProfile'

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