import { createContext } from 'react'
import type { AuthUser } from '../domain/user'

export type AuthContextValue = {
  user: AuthUser | null
  signIn: (token: string, user: AuthUser) => void
  updateAuthUser: (user: AuthUser) => void
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
