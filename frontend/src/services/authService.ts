import { apiRequest } from '../api/client'
import type { User } from '../domain/user'

export type LoginResponse = {
  token: string
  user: User
}

export function login(username: string, password: string): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: { username, password },
  })
}

export function register(
  username: string,
  email: string,
  password: string,
  phoneNumber: string | null = null,
): Promise<User> {
  return apiRequest<User>('/api/users', {
    method: 'POST',
    body: { username, email, password, phoneNumber },
  })
}
