export type PersonSummary = {
  url: string
  id: string
  name: string
}

export type KnownForTitle = {
  url: string
  title: string
}

export type Person = {
  url: string
  id: string
  name: string
  birthYear: number | null
  deathYear: number | null
  rating: number | null
  professions: string[]
  knownFor: KnownForTitle[]
  coPlayersUrl: string
  wordsUrl: string
}

export type CoPlayer = PersonSummary & {
  sharedTitles: number
}

export type PersonWord = {
  url: string
  word: string
  frequency: number
}

//GET /api/titles/:id/actors
export type PopularActor = PersonSummary & {
  rating: number
  votes: number
}