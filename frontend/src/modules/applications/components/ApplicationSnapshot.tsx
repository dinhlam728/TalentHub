import { Badge, Col, Row } from 'react-bootstrap'
import { isValidWebUrl } from '../../../shared/validation/isValidWebUrl'
import type { ProfileSnapshot } from '../types/applicationTypes'

function SnapshotLink({ label, url, httpsOnly }: { label: string; url: string | null; httpsOnly: boolean }) {
  const trimmed = url?.trim() ?? ''
  if (!trimmed || !isValidWebUrl(trimmed, httpsOnly)) return <span>—</span>
  return <a href={trimmed} target="_blank" rel="noopener noreferrer">{label}</a>
}

export function ApplicationSnapshot({ snapshot }: { snapshot: ProfileSnapshot }) {
  const contact = [
    ['Full name', snapshot.fullName],
    ['Professional title', snapshot.professionalTitle],
    ['Contact email', snapshot.contactEmail],
    ['Phone', snapshot.phone],
  ] as const
  const background = [
    ['Summary', snapshot.summary],
    ['Experience', snapshot.experience],
    ['Education', snapshot.education],
  ] as const

  return (
    <section className="border-top pt-4 mt-4" aria-labelledby="snapshot-heading">
      <h2 id="snapshot-heading" className="h5">Profile at submission</h2>
      <Row as="dl" className="g-3 mb-0">
        {contact.map(([label, value]) => (
          <Col key={label} xs={12} sm={6}>
            <dt className="detail-label">{label}</dt>
            <dd className="mb-0 text-break">{value ?? '—'}</dd>
          </Col>
        ))}
        <Col xs={12} sm={6}>
          <dt className="detail-label">CV link</dt>
          <dd className="mb-0"><SnapshotLink label="Open submitted CV" url={snapshot.cvUrl} httpsOnly /></dd>
        </Col>
        <Col xs={12} sm={6}>
          <dt className="detail-label">Portfolio link</dt>
          <dd className="mb-0"><SnapshotLink label="Open portfolio" url={snapshot.portfolioUrl} httpsOnly={false} /></dd>
        </Col>
        <Col xs={12}>
          <dt className="detail-label">Skills</dt>
          <dd className="mb-0 d-flex flex-wrap gap-2">
            {snapshot.skills.length === 0 ? '—' : snapshot.skills.map((skill) => (
              <Badge key={skill} bg="light" text="dark" className="border">{skill}</Badge>
            ))}
          </dd>
        </Col>
        {background.map(([label, value]) => (
          <Col key={label} xs={12}>
            <dt className="detail-label">{label}</dt>
            <dd className="detail-prose text-break">{value ?? '—'}</dd>
          </Col>
        ))}
      </Row>
    </section>
  )
}
