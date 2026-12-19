// The items of GET /api/users/:userId/search-history, newest first.
// id is a string because the database column is a BIGINT.
export type SearchHistoryEntry = {
  url: string
  id: string
  searchText: string
  // The search to run again, as an API URI, for example "/api/people?name=hanks"
  searchUrl: string
  // ISO 8601 in UTC, for example "2026-11-11T14:30:00.000Z"
  time: string
}
