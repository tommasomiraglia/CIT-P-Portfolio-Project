import { useMemo, useState } from 'react'
import { Button, Card, ListGroup } from 'react-bootstrap'
import { Link, useSearchParams } from 'react-router'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import { useRequiredUser } from '../context/useAuth'
import type { SearchHistoryEntry } from '../domain/searchHistory'
import { usePagedResource } from '../hooks/usePagedResource'
import { parsePage } from '../services/paging'
import {
  clearSearchHistory,
  deleteSearchHistoryEntry,
  listSearchHistory,
} from '../services/searchHistoryService'

// The API gives "/api/people?name=hanks"; the page lives at "/people?name=hanks"
function pagePath(apiUrl: string): string {
  return apiUrl.replace(/^\/api/, '')
}

// "17 Dec 2026, 14:30", in the user's own time zone and language
const timeFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

// /account/history: the user's searches, newest first. Clicking one runs it again
function SearchHistoryPage() {
  const user = useRequiredUser()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePage(searchParams.get('page'))
  // Bumped after a delete, so the page is read again from the API
  const [version, setVersion] = useState(0)
  const [busy, setBusy] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const load = useMemo(
    () => (signal: AbortSignal) => listSearchHistory(user.id, page, signal),
    // version only forces a new loader, so the list is fetched again
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user.id, page, version],
  )
  const { data, loading, error } = usePagedResource<SearchHistoryEntry>(load)

  function goToPage(newPage: number) {
    setSearchParams(newPage === 1 ? {} : { page: String(newPage) })
  }

  async function deleteEntry(entry: SearchHistoryEntry) {
    setBusy(entry.id)
    setActionError(null)
    try {
      await deleteSearchHistoryEntry(user.id, entry.id)
      // The last entry of a later page is gone: show the page before it
      if (data !== null && data.items.length === 1 && page > 1) {
        goToPage(page - 1)
      } else {
        setVersion((current) => current + 1)
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(null)
    }
  }

  async function clearAll() {
    if (!window.confirm('Delete your whole search history? This cannot be undone.')) return
    setBusy('all')
    setActionError(null)
    try {
      await clearSearchHistory(user.id)
      goToPage(1)
      setVersion((current) => current + 1)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(null)
    }
  }

  const hasEntries = data !== null && data.items.length > 0

  return (
    <Card className="account-panel">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start gap-3 mb-2">
          <h2 className="account-panel-title mb-0">Search history</h2>
          <Button
            variant="outline-dark"
            size="sm"
            disabled={!hasEntries || busy !== null}
            onClick={() => void clearAll()}
          >
            {busy === 'all' ? 'Clearing...' : 'Clear history'}
          </Button>
        </div>
        <p className="text-secondary small">
          Searches you make while logged in are saved here. Click one to run it again.
        </p>

        {actionError && <ErrorAlert message={actionError} />}
        {loading && <LoadingSpinner label="Loading your searches..." />}
        {error && <ErrorAlert message={error} />}
        {data && data.items.length === 0 && (
          <p className="text-secondary mb-0">
            No searches yet. <Link to="/titles">Search for a title</Link> to start your history.
          </p>
        )}
        {hasEntries && (
          <>
            <ListGroup variant="flush" className="account-list">
              {data.items.map((entry) => (
                <ListGroup.Item
                  key={entry.id}
                  className="d-flex justify-content-between align-items-center gap-3"
                >
                  <div className="history-entry">
                    <Link to={pagePath(entry.searchUrl)}>{entry.searchText}</Link>
                    <time className="text-secondary small" dateTime={entry.time}>
                      {timeFormat.format(new Date(entry.time))}
                    </time>
                  </div>
                  <Button
                    variant="link"
                    size="sm"
                    className="text-danger p-0"
                    disabled={busy !== null}
                    aria-label={`Delete search "${entry.searchText}"`}
                    onClick={() => void deleteEntry(entry)}
                  >
                    {busy === entry.id ? 'Deleting...' : 'Delete'}
                  </Button>
                </ListGroup.Item>
              ))}
            </ListGroup>
            <Pagination
              page={data.page}
              hasPrev={data.prev !== null}
              hasNext={data.next !== null}
              onPageChange={goToPage}
            />
          </>
        )}
      </Card.Body>
    </Card>
  )
}

export default SearchHistoryPage
