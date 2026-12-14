import { useEffect, useMemo, useState } from 'react'
import { Alert, Button, Card, Form } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../context/useAuth'
import type { Genre } from '../domain/genre'
import { addGenreFavorite, getGenres, getUserGenres, removeGenreFavorite } from '../services/genreService'

type GenreLoadResult = {
  userId: number | null
  genres: Genre[]
  favorites: Set<number>
  error: string | null
}

const EMPTY_GENRES: Genre[] = []

function GenresPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loadResult, setLoadResult] = useState<GenreLoadResult | null>(null)
  const [filter, setFilter] = useState('')
  const [busyGenres, setBusyGenres] = useState<Set<number>>(new Set())
  const [mutationError, setMutationError] = useState<string | null>(null)
  const userId = user?.id ?? null
  const currentLoad = loadResult?.userId === userId ? loadResult : null
  const genres = currentLoad?.genres ?? EMPTY_GENRES
  const favorites = currentLoad?.favorites ?? new Set<number>()
  const loading = currentLoad === null
  const error = mutationError ?? currentLoad?.error ?? null

  useEffect(() => {
    const controller = new AbortController()

    Promise.all([
      getGenres(1, 100, controller.signal),
      userId !== null
        ? getUserGenres(userId, 1, 100, controller.signal)
        : Promise.resolve(null),
    ])
      .then(([genrePage, favoritePage]) => {
        setLoadResult({
          userId,
          genres: genrePage.items,
          favorites: new Set(favoritePage?.items.map((genre) => genre.id) ?? []),
          error: null,
        })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setLoadResult({
          userId,
          genres: [],
          favorites: new Set(),
          error: err instanceof Error ? err.message : String(err),
        })
      })

    return () => controller.abort()
  }, [userId])

  const visibleGenres = useMemo(() => {
    const query = filter.trim().toLowerCase()
    return query === ''
      ? genres
      : genres.filter((genre) => genre.name.toLowerCase().includes(query))
  }, [filter, genres])

  async function toggleFavorite(genre: Genre) {
    if (!user) {
      navigate('/login')
      return
    }

    setMutationError(null)
    setBusyGenres((current) => new Set(current).add(genre.id))
    try {
      if (favorites.has(genre.id)) {
        await removeGenreFavorite(user.id, genre.id)
        setLoadResult((current) => {
          if (current?.userId !== user.id) return current
          const next = new Set(current.favorites)
          next.delete(genre.id)
          return { ...current, favorites: next }
        })
      } else {
        await addGenreFavorite(user.id, genre.id)
        setLoadResult((current) => {
          if (current?.userId !== user.id) return current
          return { ...current, favorites: new Set(current.favorites).add(genre.id) }
        })
      }
    } catch (err) {
      setMutationError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusyGenres((current) => {
        const next = new Set(current)
        next.delete(genre.id)
        return next
      })
    }
  }

  return (
    <section className="page-section">
      <header className="page-heading genre-page-heading">
        <div>
          <p className="eyebrow">Explore by mood</p>
          <h1>Genres</h1>
          <p className="text-secondary mb-0">
            Browse the catalogue and save the genres you love.
          </p>
        </div>
        {user ? (
          <Alert variant="light" className="favorite-summary mb-0">
            <strong>{favorites.size}</strong> {favorites.size === 1 ? 'favourite' : 'favourites'} saved
          </Alert>
        ) : (
          <p className="mb-0">
            <Link to="/login">Log in</Link> to save your favourite genres.
          </p>
        )}
      </header>

      <Form className="mb-4">
        <Form.Label htmlFor="genre-filter" className="visually-hidden">
          Filter genres
        </Form.Label>
        <Form.Control
          id="genre-filter"
          type="search"
          placeholder="Filter genres"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
      </Form>

      {error && <ErrorAlert message={error} />}
      {loading && <LoadingSpinner label="Loading genres..." />}
      {!loading && !error && visibleGenres.length === 0 && (
        <p className="text-secondary py-4">
          {genres.length === 0 ? 'No genres are available.' : 'No genres match that filter.'}
        </p>
      )}
      {!loading && !error && visibleGenres.length > 0 && (
        <div className="genre-grid">
          {visibleGenres.map((genre) => {
            const isFavorite = favorites.has(genre.id)
            return (
              <Card className={`genre-card${isFavorite ? ' is-favorite' : ''}`} key={genre.id}>
                <Card.Body>
                  <div className="genre-icon" aria-hidden="true">
                    {genre.name.charAt(0)}
                  </div>
                  <Card.Title>{genre.name}</Card.Title>
                  <Button
                    className="mt-auto"
                    size="sm"
                    variant={isFavorite ? 'outline-primary' : 'light'}
                    aria-pressed={isFavorite}
                    disabled={busyGenres.has(genre.id)}
                    onClick={() => void toggleFavorite(genre)}
                  >
                    {busyGenres.has(genre.id)
                      ? 'Saving...'
                      : isFavorite
                        ? 'Remove favourite'
                        : 'Add to favourites'}
                  </Button>
                </Card.Body>
              </Card>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default GenresPage
