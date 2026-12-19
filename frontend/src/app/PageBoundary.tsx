import { Component, Suspense, type ReactNode } from 'react'
import { Alert, Button, Spinner } from 'react-bootstrap'

export class PageBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return (
        <Alert variant="warning" className="session-status">
          <p>Could not load this page. Check your connection and reload.</p>
          <Button variant="outline-dark" onClick={() => window.location.reload()}>Reload page</Button>
        </Alert>
      )
    }

    return (
      <Suspense fallback={
        <div className="session-status" role="status">
          <Spinner as="span" size="sm" className="me-2" aria-hidden="true" /> Loading page…
        </div>
      }>
        {this.props.children}
      </Suspense>
    )
  }
}
