import { useMemo } from 'react'
import { Badge, Col, Image, Row } from 'react-bootstrap'
import { useParams } from 'react-router'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import type { Title } from '../domain/title'
import { useResource } from '../hooks/useResource'
import { getTitle } from '../services/titleService'


type TitleDetailsProps = {
  title: Title
}

function TitleDetails({ title }: TitleDetailsProps) {
  // 1. Годы
  let yearsText: string | null = null
  if (title.startYear !== null) {
    yearsText =
      title.endYear !== null
        ? `${title.startYear}–${title.endYear}`
        : String(title.startYear)
  }

  // 2. Длительность
  const runtimeText =
    title.runtimeMinutes !== null ? `${title.runtimeMinutes} min` : null

  // 3. Мета-строка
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
    </>
  )
}

export default TitleDetailPage