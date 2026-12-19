import { useMemo, useState } from 'react'
import { Button, Card, ListGroup } from 'react-bootstrap'
import { Link } from 'react-router'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import { useRequiredUser } from '../context/useAuth'
import type { BookmarkKind, PersonBookmark, TitleBookmark } from '../domain/bookmark'
import type { Page } from '../domain/page'
import { usePagedResource } from '../hooks/usePagedResource'
import {
  listPersonBookmarks,
  listTitleBookmarks,
  removeBookmark,
} from '../services/bookmarkService'

// The API gives "/api/titles/tt0052520"; the page lives at "/titles/tt0052520"
function pagePath(apiUrl: string): string {
  return apiUrl.replace(/^\/api/, '')
}

// The id is the last segment of the resource URL: "/api/people/nm0000138" -> "nm0000138"
function idFromUrl(apiUrl: string): string {
  return apiUrl.slice(apiUrl.lastIndexOf('/') + 1)
}

// One row of either list: what the bookmark points to, and a button to remove it
type BookmarkRow = {
  key: string
  id: string
  name: string
  path: string
}

type BookmarkListProps = {
  userId: number
  kind: BookmarkKind
  heading: string
  emptyText: string
  load: (userId: number, page: number, signal: AbortSignal) => Promise<Page<BookmarkRow>>
}

function BookmarkList({ userId, kind, heading, emptyText, load }: BookmarkListProps) {
  const [page, setPage] = useState(1)
  // Bumped after a removal, so the page is read again from the API
  const [version, setVersion] = useState(0)
  const [removing, setRemoving] = useState<string | null>(null)
  const [removeError, setRemoveError] = useState<string | null>(null)

  const loader = useMemo(
    () => (signal: AbortSignal) => load(userId, page, signal),
    // version only forces a new loader, so the list is fetched again
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [load, userId, page, version],
  )
  const { data, loading, error } = usePagedResource<BookmarkRow>(loader)

  async function remove(row: BookmarkRow) {
    setRemoving(row.key)
    setRemoveError(null)
    try {
      await removeBookmark(userId, kind, row.id)
      // The last item of a later page is gone: show the page before it
      if (data !== null && data.items.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        setVersion((current) => current + 1)
      }
    } catch (err) {
      setRemoveError(err instanceof Error ? err.message : String(err))
    } finally {
      setRemoving(null)
    }
  }

  return (
    <section aria-labelledby={`bookmarks-${kind}-heading`} className="mb-3">
      <h3 id={`bookmarks-${kind}-heading`} className="account-subheading">
        {heading}
      </h3>
      {loading && <LoadingSpinner label={`Loading bookmarked ${heading.toLowerCase()}...`} />}
      {error && <ErrorAlert message={error} />}
      {removeError && <ErrorAlert message={removeError} />}
      {data && data.items.length === 0 && <p className="text-secondary mb-0">{emptyText}</p>}
      {data && data.items.length > 0 && (
        <>
          <ListGroup variant="flush" className="account-list">
            {data.items.map((row) => (
              <ListGroup.Item
                key={row.key}
                className="d-flex justify-content-between align-items-center gap-3"
              >
                <Link to={row.path}>{row.name}</Link>
                <Button
                  variant="link"
                  size="sm"
                  className="text-danger p-0"
                  disabled={removing !== null}
                  aria-label={`Remove bookmark of ${row.name}`}
                  onClick={() => void remove(row)}
                >
                  {removing === row.key ? 'Removing...' : 'Remove'}
                </Button>
              </ListGroup.Item>
            ))}
          </ListGroup>
          <Pagination
            page={data.page}
            hasPrev={data.prev !== null}
            hasNext={data.next !== null}
            onPageChange={setPage}
          />
        </>
      )}
    </section>
  )
}

// The two API lists, turned into the rows above. Defined outside the component, so
// they are the same functions on every render and do not trigger a reload
async function loadTitleRows(
  userId: number,
  page: number,
  signal: AbortSignal,
): Promise<Page<BookmarkRow>> {
  const result = await listTitleBookmarks(userId, page, signal)
  return {
    ...result,
    items: result.items.map((bookmark: TitleBookmark) => ({
      key: bookmark.url,
      id: idFromUrl(bookmark.title.url),
      name: bookmark.title.name,
      path: pagePath(bookmark.title.url),
    })),
  }
}

async function loadPersonRows(
  userId: number,
  page: number,
  signal: AbortSignal,
): Promise<Page<BookmarkRow>> {
  const result = await listPersonBookmarks(userId, page, signal)
  return {
    ...result,
    items: result.items.map((bookmark: PersonBookmark) => ({
      key: bookmark.url,
      id: idFromUrl(bookmark.person.url),
      name: bookmark.person.name,
      path: pagePath(bookmark.person.url),
    })),
  }
}

// /account/bookmarks: the bookmarked titles and people, each list paged on its own
function MyBookmarksPage() {
  const user = useRequiredUser()

  return (
    <Card className="account-panel">
      <Card.Body>
        <h2 className="account-panel-title">My bookmarks</h2>
        <BookmarkList
          userId={user.id}
          kind="titles"
          heading="Titles"
          emptyText="No bookmarked titles yet. Use the Bookmark button on a title page."
          load={loadTitleRows}
        />
        <BookmarkList
          userId={user.id}
          kind="people"
          heading="People"
          emptyText="No bookmarked people yet. Use the Bookmark button on a person page."
          load={loadPersonRows}
        />
      </Card.Body>
    </Card>
  )
}

export default MyBookmarksPage
