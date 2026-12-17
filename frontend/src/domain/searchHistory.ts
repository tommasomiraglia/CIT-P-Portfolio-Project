// The items of GET /api/users/:userId/search-history, newest first.
// id is a string because the database column is a BIGINT.
export type SearchHistoryEntry = {
  url: string
  id: string
  searchText: string
  // ISO 8601 in UTC, for example "2026-11-11T14:30:00.000Z"
  time: string
}
