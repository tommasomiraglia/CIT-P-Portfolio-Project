import { useMemo } from 'react'
import { Badge, ListGroup } from 'react-bootstrap'
import { Link, useSearchParams } from 'react-router'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import { useAuth } from '../context/useAuth'
import type { Rating } from '../domain/rating'
import { usePagedResource } from '../hooks/usePagedResource'
import { parsePage } from '../services/paging'
import { listMyRatings } from '../services/ratingService'

// The API gives "/api/titles/tt0052520", the page lives at "/titles/tt0052520"
function titlePagePath(apiUrl: string): string {
  return apiUrl.replace(/^\/api/, '')
}

type RatingListProps = {
  userId: number
}

function RatingList({ userId }: RatingListProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePage(searchParams.get('page'))

  const load = useMemo(
    () => (signal: AbortSignal) => listMyRatings(userId, page, signal),
    [userId, page],
  )
  const { data, loading, error } = usePagedResource<Rating>(load)

  function goToPage(newPage: number) {
    setSearchParams({ page: String(newPage) })
    window.scrollTo(0, 0)
  }

  if (loading) return <LoadingSpinner label="Loading your ratings..." />
  if (error) return <ErrorAlert message={error} />
  if (data === null || data.items.length === 0) {
    return (
      <EmptyState message="You have not rated any titles yet.">
        <p>Open a title and give it a rating from 1 to 10.</p>
      </EmptyState>
    )
  }

  return (
    <>
      <ListGroup>
        {data.items.map((rating) => (
          <ListGroup.Item
            key={rating.url}
            className="d-flex justify-content-between align-items-start gap-3"
          >
            <div>
              <Link to={titlePagePath(rating.title.url)}>{rating.title.name}</Link>
              {rating.comment && (
                <div className="small text-secondary">{rating.comment}</div>
              )}
            </div>
            <Badge bg="dark">{rating.rating}</Badge>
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
  )
}

function MyRatingsPage() {
  const { user } = useAuth()

  return (
    <section className="page-section">
      <Link to="/account">← My account</Link>
      <h1 className="mt-2 mb-4">My ratings</h1>
      {user === null ? (
        <p>
          <Link to="/login">Log in</Link> to see your ratings.
        </p>
      ) : (
        <RatingList userId={user.id} />
      )}
    </section>
  )
}

export default MyRatingsPage