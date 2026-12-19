// Unit tests for reading a saved search back into the search to run again. No database
// needed (2-E.1).
import { describe, expect, test } from 'vitest';
import { searchUrlFor, toSearchHistoryDto } from '../src/mappers/search-history.mapper.js';

describe('searchUrlFor', () => {
  test.each([
    ['a text search', 'Twilight Zone', '/api/titles?search=Twilight+Zone'],
    ['a people search', 'name:hanks', '/api/people?name=hanks'],
    ['a people search with a space', 'name:tom hanks', '/api/people?name=tom+hanks'],
    [
      'a structured search',
      'title:batman characters:joker',
      '/api/titles?title=batman&characters=joker',
    ],
    [
      'a structured search with spaces in a field',
      'title:dark knight names:heath ledger',
      '/api/titles?title=dark+knight&names=heath+ledger',
    ],
    [
      'all four structured fields',
      'title:a plot:b characters:c names:d',
      '/api/titles?title=a&plot=b&characters=c&names=d',
    ],
    // Saved before people searches got their prefix: there is no way to tell, so a title search
    ['an old people search without the prefix', 'hanks', '/api/titles?search=hanks'],
    ['text with a colon that is not a field', 're:boot', '/api/titles?search=re%3Aboot'],
    [
      '"name:" mixed with structured fields',
      'name:hanks title:big',
      '/api/titles?search=name%3Ahanks+title%3Abig',
    ],
    ['a field with no text', 'title:', '/api/titles?search=title%3A'],
    ['characters that need encoding', "name:o'brien & co", '/api/people?name=o%27brien+%26+co'],
  ])('%s', (_case, value, expected) => {
    expect(searchUrlFor(value)).toBe(expected);
  });
});

describe('toSearchHistoryDto', () => {
  test('sends the text as saved and the search to run again', () => {
    const row = { historyid: '42', time: new Date('2026-12-19T10:00:00Z'), value: 'name:hanks' };
    expect(toSearchHistoryDto(7, row)).toEqual({
      url: '/api/users/7/search-history/42',
      id: '42',
      searchText: 'name:hanks',
      searchUrl: '/api/people?name=hanks',
      time: '2026-12-19T10:00:00.000Z',
    });
  });
});
