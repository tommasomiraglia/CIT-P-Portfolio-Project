import { ApiError } from '../api/ApiError'
import { apiGet, apiRequest, buildQuery } from '../api/client'
import type { Page } from '../domain/page'
import type { SearchHistoryEntry } from '../domain/searchHistory'

function historyPath(userId: number): string {
  return `/api/users/${userId}/search-history`
}

// One page of the user's searches, newest first
export function listSearchHistory(
  userId: number,
  page: number,
  signal?: AbortSignal,
): Promise<Page<SearchHistoryEntry>> {
  return apiGet<Page<SearchHistoryEntry>>(
    `${historyPath(userId)}${buildQuery({ page })}`,
    signal,
  )
}

// An entry that is already gone (deleted in another tab) counts as deleted
export async function deleteSearchHistoryEntry(userId: number, entryId: string): Promise<void> {
  try {
    await apiRequest<void>(`${historyPath(userId)}/${encodeURIComponent(entryId)}`, {
      method: 'DELETE',
    })
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return
    throw err
  }
}

export function clearSearchHistory(userId: number): Promise<void> {
  return apiRequest<void>(historyPath(userId), { method: 'DELETE' })
}
