import type { ReactNode } from 'react'
import { Button, Container } from 'react-bootstrap'
import { Link, NavLink } from 'react-router-dom'
import type { Account } from '../../modules/auth/types/authTypes'

interface AppLayoutProps {
  currentAccount: Account | undefined
  hasSession: boolean
  signOut: () => void
  children: ReactNode
}

function navLinkClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'app-nav-link active' : 'app-nav-link'
}

export function AppLayout({ currentAccount, hasSession, signOut, children }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Container className="app-header-content flex-wrap py-2">
          <div className="d-flex flex-wrap align-items-center gap-2 gap-md-4">
            <Link className="brand" to="/jobs" aria-label="TalentHub home">
              <span className="brand-mark" aria-hidden="true">TH</span>
              <span>TalentHub</span>
            </Link>
            <nav aria-label="Primary navigation" className="app-nav flex-wrap">
              <NavLink to="/jobs" className={navLinkClass}>
                Jobs
              </NavLink>
              {currentAccount?.role === 'RECRUITER' && (
                <>
                  <NavLink to="/recruiter/jobs" className={navLinkClass}>
                    My jobs
                  </NavLink>
                  <NavLink to="/recruiter/applications" className={navLinkClass}>
                    Applications
                  </NavLink>
                </>
              )}
              {currentAccount?.role === 'CANDIDATE' && (
                <>
                  <NavLink to="/candidate/profile" className={navLinkClass}>
                    My profile
                  </NavLink>
                  <NavLink to="/candidate/applications" className={navLinkClass}>
                    My applications
                  </NavLink>
                </>
              )}
            </nav>
          </div>
          {hasSession ? (
            <div className="d-flex align-items-center gap-3">
              {currentAccount && (
                <span className="account-email d-none d-sm-inline">{currentAccount.email}</span>
              )}
              <Button variant="outline-primary" size="sm" onClick={signOut}>Sign out</Button>
            </div>
          ) : (
            <div className="d-flex align-items-center gap-2">
              <Link className="btn btn-outline-primary btn-sm" to="/login">Sign in</Link>
              <Link className="btn btn-primary btn-sm" to="/register">Register</Link>
            </div>
          )}
        </Container>
      </header>

      <Container as="main" className="app-content">
        {children}
      </Container>
    </div>
  )
}
