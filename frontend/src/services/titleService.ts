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

export function searchTitlesByWords(
  words: string,
  match: 'exact' | 'any' | 'ranked',
  page: number,
  signal?: AbortSignal,
): Promise<Page<TitleSummary>> {
  return apiGet<Page<TitleSummary>>(
    `/api/titles${buildQuery({ words, match, page })}`,
    signal,
  )
}

export type RelatedWord = {
  url: string
  word: string
  frequency: number
}

export function searchRelatedWords(
  words: string,
  page: number,
  signal?: AbortSignal,
): Promise<Page<RelatedWord>> {
  return apiGet<Page<RelatedWord>>(
    `/api/words${buildQuery({ words, page })}`,
    signal,
  )
}

export function getTitle(titleId: string, signal?: AbortSignal): Promise<Title> {
  return apiGet<Title>(`/api/titles/${encodeURIComponent(titleId)}`, signal)
}
