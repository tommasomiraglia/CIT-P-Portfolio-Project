import { apiGet, buildQuery } from '../api/client'
import type { Page } from '../domain/page'
import type { Title, TitleSummary } from '../domain/title'

export function searchTitles(
  search: string,
  page: number,
  signal?: AbortSignal,
): Promise<Page<TitleSummary>> {
  return apiGet<Page<TitleSummary>>(
    `/api/titles${buildQuery({ search, page })}`,
    signal,
  )
}

export function getTitle(titleId: string, signal?: AbortSignal): Promise<Title> {
  return apiGet<Title>(`/api/titles/${encodeURIComponent(titleId)}`, signal)
}
