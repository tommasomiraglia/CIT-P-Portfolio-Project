export type RatingInput = {
  rating: number
  comment: string | null
}

export type TitleReference = {
  url: string
  name: string
}

export type Rating = {
  url: string
  title: TitleReference
  rating: number
  comment: string | null
}
