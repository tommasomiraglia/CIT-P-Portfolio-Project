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

// Where a saved search leads when the user runs it again. The API stores one text per
// search: a structured search as "title:batman names:ledger", anything else as the
// plain text. A name search is stored the same way as a title search, so the text
// alone cannot tell them apart; it is run again as a title search.
const STRUCTURED_PART = /^(title|plot|characters|names):(.+)$/

export function searchAgainPath(searchText: string): string {
  // Split before every "field:", so a value may contain spaces: "title:dark knight names:ledger"
  const parts = searchText.split(/\s+(?=(?:title|plot|characters|names):)/)
  const fields = parts.map((part) => STRUCTURED_PART.exec(part))
  if (fields.every((match) => match !== null)) {
    const params = new URLSearchParams()
    for (const match of fields) {
      if (match) params.set(match[1], match[2].trim())
    }
    return `/titles?${params.toString()}`
  }
  return `/titles?search=${encodeURIComponent(searchText)}`
}
