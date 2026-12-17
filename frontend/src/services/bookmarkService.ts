import { ApiError } from '../api/ApiError'
import { apiGet, apiRequest, buildQuery } from '../api/client'
import type { BookmarkKind, PersonBookmark, TitleBookmark } from '../domain/bookmark'
import type { Page } from '../domain/page'

// /api/users/:userId/bookmarks/titles or .../people, optionally with one id
function bookmarkPath(userId: number, kind: BookmarkKind, id?: string): string {
  const base = `/api/users/${userId}/bookmarks/${kind}`
  return id === undefined ? base : `${base}/${encodeURIComponent(id)}`
}

// Whether the user bookmarked this title or person. The API answers 404 for "no",
// which here is an answer, not an error
export async function isBookmarked(
  userId: number,
  kind: BookmarkKind,
  id: string,
  signal?: AbortSignal,
): Promise<boolean> {
  try {
    await apiGet<unknown>(bookmarkPath(userId, kind, id), signal)
    return true
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return false
    throw err
  }
}

// PUT is idempotent: bookmarking something already bookmarked is not an error
export async function addBookmark(userId: number, kind: BookmarkKind, id: string): Promise<void> {
  await apiRequest<unknown>(bookmarkPath(userId, kind, id), { method: 'PUT' })
}

// A bookmark that is already gone (removed in another tab) counts as removed
export async function removeBookmark(
  userId: number,
  kind: BookmarkKind,
  id: string,
): Promise<void> {
  try {
    await apiRequest<void>(bookmarkPath(userId, kind, id), { method: 'DELETE' })
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return
    throw err
  }
}

export function listTitleBookmarks(
  userId: number,
  page: number,
  signal?: AbortSignal,
): Promise<Page<TitleBookmark>> {
  return apiGet<Page<TitleBookmark>>(
    `${bookmarkPath(userId, 'titles')}${buildQuery({ page })}`,
    signal,
  )
}

export function listPersonBookmarks(
  userId: number,
  page: number,
  signal?: AbortSignal,
): Promise<Page<PersonBookmark>> {
  return apiGet<Page<PersonBookmark>>(
    `${bookmarkPath(userId, 'people')}${buildQuery({ page })}`,
    signal,
  )
}
