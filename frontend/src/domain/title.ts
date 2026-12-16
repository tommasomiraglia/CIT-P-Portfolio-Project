// One element of a title list, for example GET /api/titles?search=zone
export type TitleSummary = {
  url: string
  id: string
  title: string
}

//GET /api/titles/:id/similar
export type SimilarTitle = TitleSummary & { 
  sharedGenres: number
}

//GET /api/titles?title=&plot=&characters=&names=
export type TitleFieldSearch = {
  title: string
  plot: string
  characters: string
  names: string
}

export type TitleRating = {
  average: number
  votes: number
}

// GET /api/titles/:id
export type Title = {
  url: string
  id: string
  title: string
  type: string
  isAdult: boolean
  startYear: number | null
  endYear: number | null
  runtimeMinutes: number | null
  plot: string | null
  posterUrl: string | null
  genres: string[]
  rating: TitleRating | null
}

//GET /api/titles?words=.... combines the words
export type WordMatch = 'exact' | 'any' | 'ranked'
