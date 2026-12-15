import { useMemo } from 'react'
import { Badge, Col, Image, Row, ListGroup } from 'react-bootstrap'
import { useParams, Link } from 'react-router'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import type { Title } from '../domain/title'
import { useResource } from '../hooks/useResource'
import { getTitle, getPopularActors } from '../services/titleService'
import EmptyState from '../components/EmptyState'
import type { PopularActor } from '../domain/person'
import { usePagedResource } from '../hooks/usePagedResource'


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
      </Col>
    </Row>
  )
}

type TitleListProps = {
  titleId: string
}

function PopularActorsList({ titleId }: TitleListProps) {
  const load = useMemo(
    () => (signal: AbortSignal) => getPopularActors(titleId, 1, signal),
    [titleId],
  )
  const { data, loading, error } = usePagedResource<PopularActor>(load)

  if (loading) return <LoadingSpinner label="Loading actors..." />
  if (error) return <ErrorAlert message={error} />
  if (data === null || data.items.length === 0) {
    return <EmptyState message="No actors found for this title." />
  }

  return (
    <ListGroup>
      {data.items.map((actor) => (
        <ListGroup.Item key={actor.id}>
          <Link to={`/people/${actor.id}`}>{actor.name}</Link>
          <div className="small text-secondary">Rating {actor.rating}</div>
        </ListGroup.Item>
      ))}
    </ListGroup>
  )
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
      {data && (
        <section className="mt-5">
          <h2 className="h4 mb-3">Most popular actors</h2>
          <PopularActorsList titleId={data.id} />
        </section>
      )}
    </>
  )
}

export default TitleDetailPage