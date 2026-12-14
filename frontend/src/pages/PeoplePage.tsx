import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Card, Form, InputGroup } from 'react-bootstrap'
import { Link, useSearchParams } from 'react-router'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import type { PersonSummary } from '../domain/person'
import { usePagedResource } from '../hooks/usePagedResource'
import { parsePage } from '../services/paging'
import { searchPeople } from '../services/personService'

type PeopleSearchFormProps = {
  initialSearch: string
  onSearch: (name: string) => void
}

function PeopleSearchForm({ initialSearch, onSearch }: PeopleSearchFormProps) {
  const [searchText, setSearchText] = useState(initialSearch)

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = searchText.trim()
    if (name === '') return
    onSearch(name)
  }

  return (
    <Form className="search-panel mb-4" onSubmit={submitSearch}>
      <Form.Label htmlFor="people-search" className="visually-hidden">
        Search people by name
      </Form.Label>
      <InputGroup>
        <Form.Control
          id="people-search"
          type="search"
          placeholder="Try a name, such as Greta Gerwig"
          aria-label="Search people by name"
          maxLength={200}
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <Button type="submit">Search people</Button>
      </InputGroup>
    </Form>
  )
}

function PeoplePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = (searchParams.get('name') ?? '').trim()
  const page = parsePage(searchParams.get('page'))

  const load = useMemo(
    () => (search === '' ? null : (signal: AbortSignal) => searchPeople(search, page, signal)),
    [page, search],
  )
  const { data, loading, error } = usePagedResource<PersonSummary>(load)

  function submitSearch(name: string) {
    setSearchParams({ name })
  }

  function goToPage(newPage: number) {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(newPage))
    setSearchParams(params)
    window.scrollTo(0, 0)
  }

  return (
    <section className="page-section">
      <header className="page-heading">
        <div>
          <p className="eyebrow">The people behind the stories</p>
          <h1>Find a person</h1>
          <p className="text-secondary mb-0">
            Search actors, directors, and other film professionals.
          </p>
        </div>
      </header>

      <PeopleSearchForm key={search} initialSearch={search} onSearch={submitSearch} />

      {search === '' && (
        <EmptyState message="Search for a person to explore their work and collaborators." />
      )}
      {loading && <LoadingSpinner label="Searching people..." />}
      {error && <ErrorAlert message={error} />}
      {data && data.items.length === 0 && (
        <EmptyState message={`No people found for "${search}".`}>
          <p>Check the spelling or try a shorter name.</p>
        </EmptyState>
      )}

      {data && data.items.length > 0 && (
        <>
          <p className="text-secondary small">
            Results for <strong>{search}</strong>
          </p>
          <div className="people-grid">
            {data.items.map((person) => (
              <Card className="person-result-card h-100" key={person.id}>
                <Card.Body className="d-flex flex-column">
                  <div className="person-initial" aria-hidden="true">
                    {person.name.trim().charAt(0).toUpperCase()}
                  </div>
                  <Card.Title className="mt-3">{person.name}</Card.Title>
                  <Card.Text className="text-secondary small">{person.id}</Card.Text>
                  <Link className="stretched-link mt-auto" to={`/people/${person.id}`}>
                    View profile <span aria-hidden="true">→</span>
                  </Link>
                </Card.Body>
              </Card>
            ))}
          </div>
          <Pagination
            page={data.page}
            hasPrev={data.prev !== null}
            hasNext={data.next !== null}
            onPageChange={goToPage}
          />
        </>
      )}
    </section>
  )
}

export default PeoplePage
