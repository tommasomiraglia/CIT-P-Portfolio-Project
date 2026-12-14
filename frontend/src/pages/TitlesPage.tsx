import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { Link } from 'react-router'
import { ListGroup } from 'react-bootstrap'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import type { TitleSummary } from '../domain/title'
import { usePagedResource } from '../hooks/usePagedResource'
import { parsePage } from '../services/paging'
import { searchTitles, searchTitlesByWords } from '../services/titleService'

function TitlesPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const search = (searchParams.get('search') ?? '').trim()
  const words = (searchParams.get('words') ?? '').trim()
  const matchParam = searchParams.get('match')
  const match =
    matchParam === 'exact' || matchParam === 'any' || matchParam === 'ranked'
      ? matchParam
      : 'ranked'
  const page = parsePage(searchParams.get('page'))

  const load = useMemo(
    () => {
      if (search !== '') return (signal: AbortSignal) => searchTitles(search, page, signal)
      if (words !== '') {
        return (signal: AbortSignal) => searchTitlesByWords(words, match, page, signal)
      }
      return null
    },
    [match, page, search, words],
  )
  const { data, loading, error } = usePagedResource<TitleSummary>(load)

  function goToPage(newPage: number) {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(newPage))
    setSearchParams(params)
    window.scrollTo(0, 0)
  }

  return (
    <>
      <h1 className="mb-4">
        {search !== ''
          ? `Titles matching "${search}"`
          : words !== ''
            ? `Titles containing "${words}"`
            : 'Titles'}
      </h1>

      {search === '' && words === '' && (
        <EmptyState message="Type something in the search box to find titles." />
      )}

      {loading && <LoadingSpinner label="Searching titles..." />}

      {error && <ErrorAlert message={error} />}

      {data && data.items.length === 0 && (
        <EmptyState message={`No titles found for "${search || words}".`}>
          <p>Try another word.</p>
        </EmptyState>
      )}

      {data && data.items.length > 0 && (
        <>
          <ListGroup>
            {data.items.map((item) => (
              <ListGroup.Item key={item.id}>
                <Link to={`/titles/${item.id}`}>{item.title}</Link>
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
    </>
  )
}

export default TitlesPage
