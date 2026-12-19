// Converts a search history row into the SearchHistoryDto the API sends.
import type { SearchHistoryDto, SearchHistoryRow } from '../types/search-history.js';
import { userUrl } from './user.mapper.js';

// A saved search is one text (history.value). The searches write it in three forms:
//   people search      "name:hanks"                      (person.service.ts)
//   structured search  "title:batman characters:joker"   (title.service.ts)
//   text search        "Twilight Zone"                   (title.service.ts)
// This is the one place that reads it back, so the frontend never has to know the forms.
const STRUCTURED_FIELDS = new Set(['title', 'plot', 'characters', 'names']);
const FIELD_PART = /^(name|title|plot|characters|names):(.+)$/;

// The search to run again, as a URI of the API (docs/api-design.md 1.12).
export function searchUrlFor(value: string): string {
  // Split before every "field:", so a value may contain spaces: "title:dark knight names:ledger"
  const parts = value
    .split(/\s+(?=(?:name|title|plot|characters|names):)/)
    .map((part) => FIELD_PART.exec(part));
  if (parts.every((match) => match !== null)) {
    const fields = parts.map(([, field, text]) => [field ?? '', (text ?? '').trim()] as const);
    const [first] = fields;
    if (fields.length === 1 && first !== undefined && first[0] === 'name') {
      return `/api/people?${new URLSearchParams({ name: first[1] })}`;
    }
    if (fields.every(([field]) => STRUCTURED_FIELDS.has(field))) {
      return `/api/titles?${new URLSearchParams(fields.map(([field, text]) => [field, text]))}`;
    }
  }
  // Plain text, and entries saved before people searches got their "name:" prefix
  return `/api/titles?${new URLSearchParams({ search: value })}`;
}

// The row does not say whose entry it is: get_search_history already filters on one user,
// so the caller passes that user's id for the URL.
export function toSearchHistoryDto(userId: number, row: SearchHistoryRow): SearchHistoryDto {
  return {
    url: `${userUrl(userId)}/search-history/${row.historyid}`,
    id: row.historyid,
    searchText: row.value,
    searchUrl: searchUrlFor(row.value),
    time: row.time.toISOString(),
  };
}
