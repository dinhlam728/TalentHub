import { Button } from 'react-bootstrap'

export function ApplicationPagination({ page, totalPages, totalItems, onPageChange }: {
  page: number
  totalPages: number
  totalItems: number
  onPageChange: (page: number) => void
}) {
  return (
    <nav className="d-flex flex-wrap justify-content-between align-items-center gap-2" aria-label="Application pages">
      <span className="small text-body-secondary">
        Page {page + 1} of {totalPages} ({totalItems} total)
      </span>
      {totalPages > 1 && (
        <div className="d-flex gap-2">
          <Button variant="outline-secondary" size="sm" disabled={page === 0}
            onClick={() => onPageChange(page - 1)}>Previous</Button>
          <Button variant="outline-secondary" size="sm" disabled={page + 1 >= totalPages}
            onClick={() => onPageChange(page + 1)}>Next</Button>
        </div>
      )}
    </nav>
  )
}
