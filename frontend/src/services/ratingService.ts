import { ApiError } from '../api/ApiError'
import { apiGet, apiRequest, buildQuery } from '../api/client'
import type { Page } from '../domain/page'
import type { Rating, RatingInput } from '../domain/rating'

// Every rating URL starts with the logged-in user's id
function ratingsPath(userId: number): string {
  return `/api/users/${userId}/ratings`
}

// The user's rating of one title, or null if they have not rated it yet
export async function getMyRating(
  userId: number,
  titleId: string,
  signal?: AbortSignal,
): Promise<Rating | null> {
  try {
    return await apiGet<Rating>(`${ratingsPath(userId)}/${encodeURIComponent(titleId)}`, signal)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }
}

// Creates or replaces the rating 
export function saveRating(userId: number, titleId: string, input: RatingInput): Promise<Rating> {
  return apiRequest<Rating>(`${ratingsPath(userId)}/${encodeURIComponent(titleId)}`, {
    method: 'PUT',
    body: input,
  })
}

// Removes the rating
export function deleteRating(userId: number, titleId: string): Promise<void> {
  return apiRequest<void>(`${ratingsPath(userId)}/${encodeURIComponent(titleId)}`, {
    method: 'DELETE',
  })
}
// One page of the logged in user's ratings.
export function listMyRatings(userId: number, page: number, signal?: AbortSignal): Promise<Page<Rating>> {
  return apiGet<Page<Rating>>(`${ratingsPath(userId)}${buildQuery({ page })}`, signal)
}