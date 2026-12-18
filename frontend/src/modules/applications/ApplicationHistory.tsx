import { formatDateTime } from '../jobs/jobTypes'
import { APPLICATION_STATUS_LABELS } from './applicationTypes'
import type { ApplicationHistoryEvent } from './applicationTypes'

export function ApplicationHistory({ history }: { history: ApplicationHistoryEvent[] }) {
  return (
    <section className="border-top pt-4 mt-4" aria-labelledby="history-heading">
      <h2 id="history-heading" className="h5">Status history</h2>
      {history.length === 0 ? <p className="mb-0">No status changes recorded.</p> : (
        <ol className="list-group list-group-flush">
          {history.map((event) => (
            <li key={event.id} className="list-group-item d-flex flex-wrap justify-content-between gap-2 px-0">
              <span>
                {event.oldStatus === null ? 'Application submitted' :
                  `${APPLICATION_STATUS_LABELS[event.oldStatus]} → ${APPLICATION_STATUS_LABELS[event.newStatus]}`}
              </span>
              <time className="small text-body-secondary" dateTime={event.changedAt}>{formatDateTime(event.changedAt)}</time>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
