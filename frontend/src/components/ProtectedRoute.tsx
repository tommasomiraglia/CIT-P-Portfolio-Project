import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/useAuth'

type ProtectedRouteProps = {
  // Rendered when logged in. Without it the nested routes render, through <Outlet />
  children?: ReactNode
}

// Pages that only make sense for a logged-in user. A visitor is sent to the login page,
// which sends them back here after logging in (the "from" state).
// This only decides what the browser shows: the API checks the token on every request,
// so it is not what keeps another user's data private.
function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user } = useAuth()
  const location = useLocation()

  if (user === null) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return children ?? <Outlet />
}

export default ProtectedRoute
