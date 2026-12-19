import { useMemo, useState } from 'react'
import { Button } from 'react-bootstrap'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'
import type { BookmarkKind } from '../domain/bookmark'
import { useResource } from '../hooks/useResource'
import { addBookmark, isBookmarked, removeBookmark } from '../services/bookmarkService'

type BookmarkButtonProps = {
  kind: BookmarkKind
  // The title id (tt...) or person id (nm...)
  id: string
}

// The "Bookmark" button of a title or person page (Figma frames 03 and 04).
// Visitors see it too: clicking it takes them to the login page and back here.
function BookmarkButton({ kind, id }: BookmarkButtonProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  if (user === null) {
    return (
      <Button
        variant="outline-dark"
        className="bookmark-button"
        onClick={() => navigate('/login', { state: { from: location } })}
      >
        Bookmark
      </Button>
    )
  }

  // Keyed by user and id, so its state starts fresh when either changes
  return <UserBookmarkButton key={`${user.id}:${kind}:${id}`} userId={user.id} kind={kind} id={id} />
}

type UserBookmarkButtonProps = BookmarkButtonProps & {
  userId: number
}

function UserBookmarkButton({ userId, kind, id }: UserBookmarkButtonProps) {
  const load = useMemo(
    () => (signal: AbortSignal) => isBookmarked(userId, kind, id, signal),
    [userId, kind, id],
  )
  const initial = useResource<boolean>(load)
  // null until the user clicks: until then the loaded state is the truth
  const [toggled, setToggled] = useState<boolean | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const bookmarked = toggled ?? initial.data
  const what = kind === 'titles' ? 'title' : 'person'

  async function toggle() {
    if (bookmarked === null) return
    setSaving(true)
    setError(null)
    try {
      if (bookmarked) {
        await removeBookmark(userId, kind, id)
      } else {
        await addBookmark(userId, kind, id)
      }
      setToggled(!bookmarked)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bookmark-control">
      <Button
        variant={bookmarked ? 'dark' : 'outline-dark'}
        className="bookmark-button"
        aria-pressed={bookmarked ?? undefined}
        disabled={bookmarked === null || saving}
        onClick={() => void toggle()}
      >
        {bookmarked ? 'Bookmarked ✓' : 'Bookmark'}
      </Button>
      {initial.error && (
        <p className="text-danger small mt-1 mb-0" role="alert">
          Could not load whether this {what} is bookmarked: {initial.error}
        </p>
      )}
      {error && (
        <p className="text-danger small mt-1 mb-0" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default BookmarkButton
