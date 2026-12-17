import { useContext } from 'react'
import type { AuthUser } from '../domain/user'
import { AuthContext } from './auth-context'

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// For pages behind <ProtectedRoute>: the user is always there, so the page does not have
// to handle "not logged in" itself. If the user logs out (or the token expires) while the
// page is open, ProtectedRoute redirects before this page renders again.
export function useRequiredUser(): AuthUser {
  const { user } = useAuth()
  if (user === null) {
    throw new Error('useRequiredUser must be used inside a <ProtectedRoute>')
  }
  return user
}
