import { apiRequest } from '../api/client'
import type { User } from '../domain/user'

export type ProfileChanges = {
  username: string
  email: string
  phoneNumber: string | null
}

export function getUser(userId: number, signal?: AbortSignal): Promise<User> {
  return apiRequest<User>(`/api/users/${userId}`, { signal })
}

export function updateUser(userId: number, changes: ProfileChanges): Promise<User> {
  return apiRequest<User>(`/api/users/${userId}`, {
    method: 'PATCH',
    body: changes,
  })
}

export function deleteUser(userId: number): Promise<void> {
  return apiRequest<void>(`/api/users/${userId}`, { method: 'DELETE' })
}
