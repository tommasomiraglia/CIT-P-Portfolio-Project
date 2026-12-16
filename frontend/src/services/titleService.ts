import { apiGet, buildQuery } from '../api/client'
import type { Page } from '../domain/page'
import type { Title, TitleSummary, SimilarTitle, TitleFieldSearch } from '../domain/title'
import type { PopularActor } from '../domain/person'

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

export function searchTitlesByFields(
  fields: TitleFieldSearch,
  page: number,
  signal?: AbortSignal,
): Promise<Page<TitleSummary>> {
  return apiGet<Page<TitleSummary>>(`/api/titles${buildQuery({ ...fields, page })}`, signal)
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

export function getSimilarTitles(titleId: string, page: number, signal?: AbortSignal): Promise<Page<SimilarTitle>> {
  return apiGet<Page<SimilarTitle>>(`/api/titles/${encodeURIComponent(titleId)}/similar${buildQuery({ page })}`, signal)
}

export function getPopularActors(titleId: string, page: number, signal?: AbortSignal): Promise<Page<PopularActor>> {
  return apiGet<Page<PopularActor>>(`/api/titles/${encodeURIComponent(titleId)}/actors${buildQuery({ page })}`, signal)
}