import { Navigate, Outlet } from 'react-router-dom'
import type { Account, Role } from '../../modules/auth/types/authTypes'

const homePath: Record<Role, string> = {
  CANDIDATE: '/candidate',
  RECRUITER: '/recruiter/jobs',
}

export function RequireGuest({ account }: { account: Account | undefined }) {
  return account ? <Navigate to={homePath[account.role]} replace /> : <Outlet />
}

export function RequireRole({ account, role }: { account: Account | undefined; role: Role }) {
  if (!account) return <Navigate to="/login" replace />
  if (account.role !== role) return <Navigate to={homePath[account.role]} replace />
  return <Outlet />
}
