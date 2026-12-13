import type { ResourceRef } from './page'

// One element of a people list, for example GET /api/people?name=spielberg
export type PersonSummary = {
  url: string
  id: string
  name: string
}

// GET /api/people/:id  (field names to be checked against the real JSON)
export type Person = {
  url: string
  id: string
  name: string
  birthYear: number | null
  deathYear: number | null
  rating: number | null
  professions: string[]
  knownFor: ResourceRef[]
  coPlayersUrl: string
}

// One element of GET /api/people/:id/co-players
export type CoPlayer = {
  url: string
  id: string
  name: string
  sharedTitles: number
}
