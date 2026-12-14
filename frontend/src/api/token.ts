import type { AuthUser } from '../domain/user'

const TOKEN_KEY = 'token'
const USER_KEY = 'auth-user'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  window.dispatchEvent(new Event('auth:logout'))
}

export function getCurrentUser(): AuthUser | null {
  const savedUser = localStorage.getItem(USER_KEY)
  if (!savedUser) return null

  try {
    const user: unknown = JSON.parse(savedUser)
    if (
      typeof user === 'object' &&
      user !== null &&
      'id' in user &&
      typeof user.id === 'number' &&
      Number.isInteger(user.id) &&
      'username' in user &&
      typeof user.username === 'string'
    ) {
      return { id: user.id, username: user.username }
    }
  } catch {
    localStorage.removeItem(USER_KEY)
  }

  return null
}

export function setCurrentUser(user: AuthUser): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}
