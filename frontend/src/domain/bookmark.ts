import type { TitleReference } from './rating'

// A reference to a person, as the API embeds it: its URL and a name to show
export type PersonReference = {
  url: string
  name: string
}

// GET/PUT /api/users/:userId/bookmarks/titles/:titleId, and the items of the list
export type TitleBookmark = {
  url: string
  title: TitleReference
}

// GET/PUT /api/users/:userId/bookmarks/people/:personId, and the items of the list
export type PersonBookmark = {
  url: string
  person: PersonReference
}

// What can be bookmarked. The two kinds use the same URLs apart from this segment
export type BookmarkKind = 'titles' | 'people'
