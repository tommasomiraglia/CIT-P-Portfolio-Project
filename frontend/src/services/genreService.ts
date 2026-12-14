import { apiGet, apiRequest, buildQuery } from '../api/client'
import type { Genre } from '../domain/genre'
import type { Page } from '../domain/page'

export function getGenres(
  page = 1,
  pageSize = 100,
  signal?: AbortSignal,
): Promise<Page<Genre>> {
  return apiGet<Page<Genre>>(
    `/api/genres${buildQuery({ page, pageSize })}`,
    signal,
  )
}

export function getUserGenres(
  userId: number,
  page = 1,
  pageSize = 100,
  signal?: AbortSignal,
): Promise<Page<Genre>> {
  return apiGet<Page<Genre>>(
    `/api/users/${userId}/genres${buildQuery({ page, pageSize })}`,
    signal,
  )
}

export function addGenreFavorite(userId: number, genreId: number): Promise<Genre> {
  return apiRequest<Genre>(`/api/users/${userId}/genres/${genreId}`, {
    method: 'PUT',
  })
}

export function removeGenreFavorite(userId: number, genreId: number): Promise<void> {
  return apiRequest<void>(`/api/users/${userId}/genres/${genreId}`, {
    method: 'DELETE',
  })
}
