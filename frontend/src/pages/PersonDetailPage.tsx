import { useEffect, useMemo, useState } from 'react'
import { Alert, Badge, Card, Col, Row } from 'react-bootstrap'
import { Link, useParams } from 'react-router'
import BookmarkButton from '../components/BookmarkButton'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import PersonPortrait from '../components/PersonPortrait'
import type { CoPlayer, Person, PersonWord } from '../domain/person'
import { usePagedResource } from '../hooks/usePagedResource'
import { getCoPlayers, getPerson, getPersonWords } from '../services/personService'

type PersonLoadResult = {
  id: string
  person?: Person
  error?: string
}

function PersonDetailPage() {
  const { personId } = useParams()
  const [result, setResult] = useState<PersonLoadResult | null>(null)

  useEffect(() => {
    if (!personId) return

    const controller = new AbortController()
    getPerson(personId, controller.signal)
      .then((person) => setResult({ id: personId, person }))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setResult({
          id: personId,
          error: err instanceof Error ? err.message : String(err),
        })
      })

    return () => controller.abort()
  }, [personId])

  if (!personId) return <Alert variant="danger">Person id is missing.</Alert>
  const currentResult = result?.id === personId ? result : null
  if (!currentResult) return <LoadingSpinner label="Loading person..." />
  if (currentResult.error) return <ErrorAlert message={currentResult.error} />
  if (!currentResult.person) return <Alert variant="danger">Person not found.</Alert>

  return <PersonContent key={currentResult.person.id} person={currentResult.person} />
}

function PersonContent({ person }: { person: Person }) {
  const [coPlayersPage, setCoPlayersPage] = useState(1)
  const [wordsPage, setWordsPage] = useState(1)

  const coPlayersLoad = useMemo(
    () => (signal: AbortSignal) => getCoPlayers(person.id, coPlayersPage, signal),
    [coPlayersPage, person.id],
  )
  const wordsLoad = useMemo(
    () => (signal: AbortSignal) => getPersonWords(person.id, wordsPage, signal),
    [person.id, wordsPage],
  )
  const coPlayers = usePagedResource<CoPlayer>(coPlayersLoad)
  const words = usePagedResource<PersonWord>(wordsLoad)

  return (
    <section className="page-section">
      <Link to="/people" className="back-link">&larr; Back to people</Link>

      <Card className="person-profile-card my-4">
        <Row className="g-0">
          <Col xs={12} sm={4} lg={3} className="person-profile-image">
            <PersonPortrait personId={person.id} personName={person.name} />
          </Col>
          <Col>
            <Card.Body className="person-profile-body">
              <p className="eyebrow">Person profile</p>
              <h1>{person.name}</h1>
              <p className="text-secondary">{person.id}</p>
              <p className="mb-3">
                {person.birthYear !== null && `Born ${person.birthYear}`}
                {person.deathYear !== null && ` - ${person.deathYear}`}
                {person.birthYear === null && person.deathYear === null && 'Years not listed'}
              </p>
              <div className="d-flex flex-wrap gap-2 mb-3">
                {person.professions.map((profession) => (
                  <Badge bg="light" text="dark" key={profession}>
                    {profession}
                  </Badge>
                ))}
              </div>
              {person.rating !== null && (
                <p className="mb-0">
                  <span className="rating-star" aria-hidden="true">★</span>{' '}
                  Average title rating: <strong>{person.rating.toFixed(1)}</strong>
                </p>
              )}
              <div className="mt-3">
                <BookmarkButton kind="people" id={person.id} />
              </div>
            </Card.Body>
          </Col>
        </Row>
      </Card>

      <section className="content-section" aria-labelledby="known-for-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Selected credits</p>
            <h2 id="known-for-heading">Known for</h2>
          </div>
        </div>
        {person.knownFor.length === 0 ? (
          <p className="text-secondary">No notable titles are listed.</p>
        ) : (
          <div className="title-chip-list">
            {person.knownFor.map((title) => {
              const titleId = title.url.split('/').pop()
              return (
                <Link
                  className="title-chip"
                  key={title.url}
                  to={titleId ? `/titles/${titleId}` : '/titles'}
                >
                  {title.title}
                </Link>
              )
            })}
          </div>
        )}
      </section>

      <Row className="g-4 mt-2">
        <Col lg={7}>
          <section className="content-section" aria-labelledby="co-players-heading">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Shared credits</p>
                <h2 id="co-players-heading">Frequent co-players</h2>
              </div>
            </div>
            {coPlayers.loading && <LoadingSpinner label="Loading co-players..." />}
            {coPlayers.error && <ErrorAlert message={coPlayers.error} />}
            {coPlayers.data?.items.length === 0 && (
              <p className="text-secondary">No co-players are listed for this person.</p>
            )}
            {coPlayers.data && coPlayers.data.items.length > 0 && (
              <>
                <div className="co-player-list">
                  {coPlayers.data.items.map((coPlayer) => (
                    <Link
                      className="co-player-row"
                      key={coPlayer.id}
                      to={`/people/${coPlayer.id}`}
                    >
                      <span>
                        <strong>{coPlayer.name}</strong>
                        <span className="d-block text-secondary small">{coPlayer.id}</span>
                      </span>
                      <Badge bg="light" text="dark">
                        {coPlayer.sharedTitles} shared{' '}
                        {coPlayer.sharedTitles === 1 ? 'title' : 'titles'}
                      </Badge>
                    </Link>
                  ))}
                </div>
                <Pagination
                  page={coPlayers.data.page}
                  hasPrev={coPlayers.data.prev !== null}
                  hasNext={coPlayers.data.next !== null}
                  onPageChange={setCoPlayersPage}
                />
              </>
            )}
          </section>
        </Col>

        <Col lg={5}>
          <section className="content-section" aria-labelledby="typical-words-heading">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Themes in their work</p>
                <h2 id="typical-words-heading">Typical words</h2>
              </div>
            </div>
            {words.loading && <LoadingSpinner label="Loading typical words..." />}
            {words.error && <ErrorAlert message={words.error} />}
            {words.data?.items.length === 0 && (
              <p className="text-secondary">No typical words are available.</p>
            )}
            {words.data && words.data.items.length > 0 && (
              <>
                <div className="word-chip-list">
                  {words.data.items.map((item) => (
                    <Link
                      className="word-chip"
                      key={item.word}
                      to={`/titles?words=${encodeURIComponent(item.word)}&match=any`}
                    >
                      {item.word}
                      <span className="word-frequency">{item.frequency}</span>
                    </Link>
                  ))}
                </div>
                <Pagination
                  page={words.data.page}
                  hasPrev={words.data.prev !== null}
                  hasNext={words.data.next !== null}
                  onPageChange={setWordsPage}
                />
              </>
            )}
          </section>
        </Col>
      </Row>
    </section>
  )
}

export default PersonDetailPage
