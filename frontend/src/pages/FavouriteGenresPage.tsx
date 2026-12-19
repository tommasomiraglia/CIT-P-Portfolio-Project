import { useEffect, useState } from 'react'
import { Card } from 'react-bootstrap'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import { useRequiredUser } from '../context/useAuth'
import type { Genre } from '../domain/genre'
import {
  addGenreFavorite,
  getGenres,
  getUserGenres,
  removeGenreFavorite,
} from '../services/genreService'

type Loaded = {
  genres: Genre[]
  favourites: Set<number>
}

// /account/genres: every genre as a chip, filled when it is a favourite.
// A click saves at once (Figma frame "06-account-area").
// The public catalogue with the same buttons stays at /genres.
function FavouriteGenresPage() {
  const user = useRequiredUser()
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [busy, setBusy] = useState<Set<number>>(new Set())
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    // There are about 30 genres, so one page of 100 holds them all
    Promise.all([
      getGenres(1, 100, controller.signal),
      getUserGenres(user.id, 1, 100, controller.signal),
    ])
      .then(([all, mine]) =>
        setLoaded({ genres: all.items, favourites: new Set(mine.items.map((g) => g.id)) }),
      )
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setLoadError(err instanceof Error ? err.message : String(err))
      })
    return () => controller.abort()
  }, [user.id])

  async function toggle(genre: Genre) {
    if (loaded === null) return
    const wasFavourite = loaded.favourites.has(genre.id)
    setBusy((current) => new Set(current).add(genre.id))
    setSaveError(null)
    try {
      if (wasFavourite) {
        await removeGenreFavorite(user.id, genre.id)
      } else {
        await addGenreFavorite(user.id, genre.id)
      }
      setLoaded((current) => {
        if (current === null) return current
        const favourites = new Set(current.favourites)
        if (wasFavourite) favourites.delete(genre.id)
        else favourites.add(genre.id)
        return { ...current, favourites }
      })
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy((current) => {
        const next = new Set(current)
        next.delete(genre.id)
        return next
      })
    }
  }

  return (
    <Card className="account-panel">
      <Card.Body>
        <h2 className="account-panel-title">Favourite genres</h2>
        {loadError && <ErrorAlert message={loadError} />}
        {saveError && <ErrorAlert message={saveError} />}
        {!loaded && !loadError && <LoadingSpinner label="Loading genres..." />}
        {loaded && (
          <>
            <div className="genre-chip-list" role="group" aria-label="Genres">
              {loaded.genres.map((genre) => {
                const selected = loaded.favourites.has(genre.id)
                return (
                  <button
                    key={genre.id}
                    type="button"
                    className={`genre-chip${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    disabled={busy.has(genre.id)}
                    onClick={() => void toggle(genre)}
                  >
                    {genre.name}
                  </button>
                )
              })}
            </div>
            <p className="text-secondary small mt-3 mb-0">
              Filled = selected. A click saves at once.
            </p>
          </>
        )}
      </Card.Body>
    </Card>
  )
}

export default FavouriteGenresPage
