import { useEffect, useState } from 'react'
import type { PropsWithChildren } from 'react'
import type { AuthUser } from '../domain/user'
import { AuthContext } from './auth-context'
import {
  clearToken,
  getCurrentUser,
  setCurrentUser,
  setToken,
} from '../api/token'

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser())

  useEffect(() => {
    function handleAuthExpired() {
      setUser(null)
    }

    window.addEventListener('auth:logout', handleAuthExpired)
    return () => window.removeEventListener('auth:logout', handleAuthExpired)
  }, [])

  function signIn(token: string, authUser: AuthUser) {
    setToken(token)
    setCurrentUser(authUser)
    setUser(authUser)
  }

  function updateAuthUser(authUser: AuthUser) {
    setCurrentUser(authUser)
    setUser(authUser)
  }

  function signOut() {
    clearToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, signIn, updateAuthUser, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
