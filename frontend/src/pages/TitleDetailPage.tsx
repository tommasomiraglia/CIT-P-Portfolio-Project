import type { FormEvent } from 'react'
import { useMemo, useState } from 'react'
import { Badge, Button, Col, Form, Image, ListGroup, Row } from 'react-bootstrap'
import { useParams, Link } from 'react-router'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import type { SimilarTitle, Title } from '../domain/title'
import { useResource } from '../hooks/useResource'
import { getTitle, getPopularActors, getSimilarTitles } from '../services/titleService'
import EmptyState from '../components/EmptyState'
import type { PopularActor } from '../domain/person'
import { usePagedResource } from '../hooks/usePagedResource'
import Pagination from '../components/Pagination'
import type { Rating } from '../domain/rating'
import { useAuth } from '../context/useAuth'
import { deleteRating, getMyRating, saveRating } from '../services/ratingService'
import BookmarkButton from '../components/BookmarkButton'
type TitleDetailsProps = {
  title: Title
}

function TitleDetails({ title }: TitleDetailsProps) {

  let yearsText: string | null = null
  if (title.startYear !== null) {
    yearsText =
      title.endYear !== null
        ? `${title.startYear}–${title.endYear}`
        : String(title.startYear)
  }


  const runtimeText =
    title.runtimeMinutes !== null ? `${title.runtimeMinutes} min` : null

  const meta = [title.type, yearsText, runtimeText].filter(Boolean).join(' · ')

  return (
    <Row className="g-4">
      <Col md={3}>
        {title.posterUrl ? (
          <Image src={title.posterUrl} alt={`Poster for ${title.title}`} fluid rounded />
        ) : <div
          className="bg-secondary-subtle border rounded d-flex align-items-center justify-content-center text-secondary"
          style={{ aspectRatio: '2 / 3' }}
        >
          No poster
        </div>}
      </Col>

      <Col md={9}>
        <h1>{title.title}</h1>
        {meta !== '' && <p className="text-secondary">{meta}</p>}

        <p>
          {title.genres.map((genre) => (
            <Badge key={genre} bg="light" text="dark" className="me-2">
              {genre}
            </Badge>
          ))}
        </p>
        {title.rating ? <p><strong className="fs-3">{title.rating.average}</strong> / 10 ({title.rating.votes} votes)</p> : <p className="text-secondary">Not rated yet</p>}
        {title.plot && <p>{title.plot}</p>}
        <BookmarkButton kind="titles" id={title.id} />
      </Col>
    </Row>
  )
}



type TitleListProps = {
  titleId: string
}

function PopularActorsList({ titleId }: TitleListProps) {
  const [page, setPage] = useState(1)
  const load = useMemo(
    () => (signal: AbortSignal) => getPopularActors(titleId, page, signal),
    [titleId, page],
  )
  const { data, loading, error } = usePagedResource<PopularActor>(load)

  if (loading) return <LoadingSpinner label="Loading actors..." />
  if (error) return <ErrorAlert message={error} />
  if (data === null || data.items.length === 0) {
    return <EmptyState message="No actors found for this title." />
  }

  return (
    <>
      <ListGroup>
        {data.items.map((actor) => (
          <ListGroup.Item key={actor.id}>
            <Link to={`/people/${actor.id}`}>{actor.name}</Link>
            <div className="small text-secondary">Rating {actor.rating}</div>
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
  )
}

function SimilarTitleList({ titleId }: TitleListProps) {
  const [page, setPage] = useState(1)
  const load = useMemo(
    () => (signal: AbortSignal) => getSimilarTitles(titleId, page, signal),
    [titleId, page],
  )
  const { data, loading, error } = usePagedResource<SimilarTitle>(load)

  if (loading) return <LoadingSpinner label="Loading titles..." />
  if (error) return <ErrorAlert message={error} />
  if (data === null || data.items.length === 0) {
    return <EmptyState message="No titles found." />
  }

  return (
    <>
      <ListGroup>
        {data.items.map((title) => (
          <ListGroup.Item key={title.id}>
            <Link to={`/titles/${title.id}`}>{title.title}</Link>
            <div className="small text-secondary">{title.sharedGenres} shared {title.sharedGenres === 1 ? 'genre' : 'genres'}</div>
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
  )
}

function TitleTabs({ titleId }: TitleListProps) {
  const [tab, setTab] = useState<'actors' | 'similar'>('actors')

  return (
    <section className="mt-5">
      <div className="d-flex gap-2 mb-3">
        <Button
          variant={tab === 'actors' ? 'dark' : 'outline-dark'}
          onClick={() => setTab('actors')}
        >
          Most popular actors
        </Button>
        <Button
          variant={tab === 'similar' ? 'dark' : 'outline-dark'}
          onClick={() => setTab('similar')}
        >
          Similar titles
        </Button>
      </div>

      {tab === 'actors' ? (
        <PopularActorsList titleId={titleId} />
      ) : (
        <SimilarTitleList titleId={titleId} />
      )}
    </section>
  )
}

type RatingBoxProps = {
  titleId: string
}

function RatingBox({ titleId }: RatingBoxProps) {
  const { user } = useAuth()

  return (
    <section
      className="mt-4 p-3 border border-primary rounded"
      style={{ borderStyle: 'dashed' }}
    >
      <h2 className="h6 text-primary">Your rating</h2>
      {user === null ? (
        <p className="mb-0">
          <Link to="/login">Log in</Link> to rate this title.
        </p>
      ) : (
        <MyRating userId={user.id} titleId={titleId} />
      )}
    </section>
  )
}

type RatingFormProps = {
  userId: number
  titleId: string
  initial: Rating | null
}

function RatingForm({ userId, titleId, initial }: RatingFormProps) {
  const [current, setCurrent] = useState(initial)
  const [value, setValue] = useState<number | null>(initial?.rating ?? null)
  const [comment, setComment] = useState(initial?.comment ?? '')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  async function submitRating(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (value === null) return
    setSaving(true)
    setSaveError(null)
    try {
      const saved = await saveRating(userId, titleId, { rating: value, comment })
      setCurrent(saved)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

    async function removeRating() {
    setSaving(true)
    setSaveError(null)
    try {
      await deleteRating(userId, titleId)
      setCurrent(null)
      setValue(null)
      setComment('')
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Form onSubmit={submitRating}>
      {current ? (
        <p>You rated it <strong>{current.rating}</strong> / 10</p>
      ) : (
        <p className="text-secondary">You have not rated this title yet.</p>
      )}

      <div className="d-flex flex-wrap gap-2 mb-3">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
          <Button
            key={n}
            type="button"
            variant={value === n ? 'dark' : 'outline-dark'}
            onClick={() => setValue(n)}
          >
            {n}
          </Button>
        ))}
              {current && (
        <Button
          type="button"
          variant="outline-danger"
          className="ms-2"
          disabled={saving}
          onClick={removeRating}
        >
          Remove rating
        </Button>
      )}
      </div>

      <Form.Control
        as="textarea"
        rows={2}
        className="mb-3"
        placeholder="Comment (optional)"
        aria-label="Comment"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />

      {saveError && <ErrorAlert message={saveError} />}

      <Button type="submit" variant="dark" disabled={value === null || saving}>
        {saving ? 'Saving...' : 'Save rating'}
      </Button>
    </Form>
  )
}



type MyRatingProps = {
  userId: number
  titleId: string
}

function MyRating({ userId, titleId }: MyRatingProps) {
  const load = useMemo(
    () => (signal: AbortSignal) => getMyRating(userId, titleId, signal),
    [userId, titleId],
  )
  const { data, loading, error } = useResource<Rating | null>(load)

  if (loading) return <LoadingSpinner label="Loading your rating..." />
  if (error) return <ErrorAlert message={error} />
  return <RatingForm userId={userId} titleId={titleId} initial={data} />
}

function TitleDetailPage() {
  const { titleId } = useParams()
  const load = useMemo(
    () => (titleId === undefined ? null : (signal: AbortSignal) => getTitle(titleId, signal)),
    [titleId],
  )
  const { data, loading, error } = useResource<Title>(load)

  return (
    <>
      {loading && <LoadingSpinner label="Loading title..." />}
      {error && <ErrorAlert message={error} />}
      {data && <TitleDetails title={data} />}
      {data && <RatingBox key={`rating-${data.id}`} titleId={data.id} />}
      {data && <TitleTabs key={`tabs-${data.id}`} titleId={data.id} />}
    </>
  )
}




export default TitleDetailPage