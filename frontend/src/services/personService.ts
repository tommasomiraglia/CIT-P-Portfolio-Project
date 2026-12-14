import { apiGet, buildQuery } from '../api/client'
import type { Page } from '../domain/page'
import type { CoPlayer, Person, PersonSummary, PersonWord } from '../domain/person'

export function searchPeople(
  name: string,
  page: number,
  signal?: AbortSignal,
): Promise<Page<PersonSummary>> {
  return apiGet<Page<PersonSummary>>(
    `/api/people${buildQuery({ name, page })}`,
    signal,
  )
}

export function getPerson(personId: string, signal?: AbortSignal): Promise<Person> {
  return apiGet<Person>(`/api/people/${encodeURIComponent(personId)}`, signal)
}

export function getCoPlayers(
  personId: string,
  page: number,
  signal?: AbortSignal,
): Promise<Page<CoPlayer>> {
  return apiGet<Page<CoPlayer>>(
    `/api/people/${encodeURIComponent(personId)}/co-players${buildQuery({ page })}`,
    signal,
  )
}

export function getPersonWords(
  personId: string,
  page: number,
  signal?: AbortSignal,
): Promise<Page<PersonWord>> {
  return apiGet<Page<PersonWord>>(
    `/api/people/${encodeURIComponent(personId)}/words${buildQuery({ page })}`,
    signal,
  )
}
