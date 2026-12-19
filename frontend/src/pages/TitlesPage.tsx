import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Col, Form, ListGroup, Row, InputGroup } from 'react-bootstrap'
import { useSearchParams } from 'react-router'
import { Link } from 'react-router'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import type { TitleSummary, TitleFieldSearch, WordMatch } from '../domain/title'
import { usePagedResource } from '../hooks/usePagedResource'
import { parsePage } from '../services/paging'
import { searchTitles, searchTitlesByWords, searchTitlesByFields } from '../services/titleService'

type AdvancedSearchFormProps = {
  initialFields: TitleFieldSearch
  onSearch: (fields: TitleFieldSearch) => void
}

type SimpleSearchFormProps = {
  initialSearch: string
  onSearch: (search: string) => void
}

function SimpleSearchForm({ initialSearch, onSearch }: SimpleSearchFormProps) {
  const [searchText, setSearchText] = useState(initialSearch)

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = searchText.trim()
    if (query === '') return
    onSearch(query)
  }

  return (
    <Form className="mb-4" onSubmit={submitSearch}>
      <InputGroup>
        <Form.Control
          id="title-search"
          placeholder="A word from the title or plot"
          aria-label="Words to search"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <Button type="submit">Search</Button>
      </InputGroup>
    </Form>
  )
}

function AdvancedSearchForm({ initialFields, onSearch }: AdvancedSearchFormProps) {
  const [fields, setFields] = useState(initialFields)

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const anyField = Object.values(fields).some((text) => text.trim() !== '')
    if (!anyField) return
    onSearch(fields)
  }

  return (
    <Form className="mb-4" onSubmit={submitSearch}>
      <Row className="g-3">
        <Col md={6}>
          <Form.Group controlId="search-title">
            <Form.Label>Title</Form.Label>
            <Form.Control
              placeholder="A word from the title"
              value={fields.title}
              onChange={(event) => setFields({ ...fields, title: event.target.value })}
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group controlId="search-plot">
            <Form.Label>Plot</Form.Label>
            <Form.Control
              placeholder="A word from the plot"
              value={fields.plot}
              onChange={(event) => setFields({ ...fields, plot: event.target.value })}
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group controlId="search-characters">
            <Form.Label>Characters</Form.Label>
            <Form.Control
              placeholder="A character name, e.g. Superman/Batman"
              value={fields.characters}
              onChange={(event) => setFields({ ...fields, characters: event.target.value })}
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group controlId="search-names">
            <Form.Label>People</Form.Label>
            <Form.Control
              placeholder="An actor's name"
              value={fields.names}
              onChange={(event) => setFields({ ...fields, names: event.target.value })}
            />
          </Form.Group>
        </Col>
      </Row>
      <Button type="submit" className="mt-3">Search</Button>
    </Form>
  )
}

type KeywordSearchFormProps = {
  initialWords: string
  initialMatch: WordMatch
  onSearch: (words: string, match: WordMatch) => void
}

function KeywordSearchForm({ initialWords, initialMatch, onSearch }: KeywordSearchFormProps) {
  const [wordsText, setWordsText] = useState(initialWords)
  const [match, setMatch] = useState<WordMatch>(initialMatch)

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = wordsText.split(',').map((word) => word.trim()).filter(Boolean).join(',')
    if (query === '') return
    onSearch(query, match)
  }

  return (
    <Form className="mb-4" onSubmit={submitSearch}>
      <InputGroup>
        <Form.Control
          id="keyword-search"
          placeholder="Try: pirate, hero"
          aria-label="Words to search for"
          value={wordsText}
          onChange={(event) => setWordsText(event.target.value)}
        />
        <Form.Select
          aria-label="How to match the words"
          value={match}
          onChange={(event) => setMatch(event.target.value as WordMatch)}
          style={{ maxWidth: '12rem' }}
        >
          <option value="ranked">Best match first</option>
          <option value="exact">All words</option>
          <option value="any">Any word</option>
        </Form.Select>

        <Button type="submit">Search</Button>
      </InputGroup>
      <Form.Text>Separate multiple words with commas.</Form.Text>
    </Form>
  )
}


function TitlesPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const search = (searchParams.get('search') ?? '').trim()
  const title = (searchParams.get('title') ?? '').trim()
  const plot = (searchParams.get('plot') ?? '').trim()
  const characters = (searchParams.get('characters') ?? '').trim()
  const names = (searchParams.get('names') ?? '').trim()
  const hasFields = title !== '' || plot !== '' || characters !== '' || names !== ''
  const words = (searchParams.get('words') ?? '').trim()
  const [tab, setTab] = useState<'simple' | 'advanced' | 'keywords'>(
    words !== '' ? 'keywords' : hasFields ? 'advanced' : 'simple',
  )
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
      if (hasFields) {
        return (signal: AbortSignal) =>
          searchTitlesByFields({ title, plot, characters, names }, page, signal)
      }
      return null
    },
    [match, page, search, words, title, plot, characters, names, hasFields],
  )
  const { data, loading, error } = usePagedResource<TitleSummary>(load)

  function goToPage(newPage: number) {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(newPage))
    setSearchParams(params)
    window.scrollTo(0, 0)
  }

  function submitFields(fields: TitleFieldSearch) {
    setSearchParams(fields)
  }

  function submitSearch(text: string) {
    setSearchParams({ search: text })
  }

  function submitWords(words: string, match: WordMatch) {
    setSearchParams({ words, match })
  }

  return (
    <>
      <header className="page-heading title-page-heading">
        <div>
          <h1>
            {search !== ''
              ? `Titles matching "${search}"`
              : words !== ''
                ? `Titles containing "${words}"`
                : hasFields
                  ? 'Advanced search results'
                  : 'Titles'}
          </h1>
          <p className="text-secondary mb-0">
            {search !== '' || words !== '' || hasFields
              ? 'Filtered results from the catalogue.'
              : 'Browse the catalogue and discover your next favourite title.'}
          </p>
        </div>
      </header>

      <div className="d-flex gap-2 mb-3">
        <Button
          variant={tab === 'simple' ? 'dark' : 'outline-dark'}
          onClick={() => setTab('simple')}
        >
          Simple
        </Button>
        <Button
          variant={tab === 'advanced' ? 'dark' : 'outline-dark'}
          onClick={() => setTab('advanced')}
        >
          Advanced
        </Button>
        <Button
          variant={tab === 'keywords' ? 'dark' : 'outline-dark'}
          onClick={() => setTab('keywords')}
        >
          Keywords
        </Button>
      </div>

      {tab === 'simple' && (
        <SimpleSearchForm key={search} initialSearch={search} onSearch={submitSearch} />
      )}
      {tab === 'advanced' && (
        <AdvancedSearchForm
          key={`${title}|${plot}|${characters}|${names}`}
          initialFields={{ title, plot, characters, names }}
          onSearch={submitFields}
        />
      )}
      {tab === 'keywords' && (
        <KeywordSearchForm
          key={`${words}|${match}`}
          initialWords={words}
          initialMatch={match}
          onSearch={submitWords}
        />
      )}

      {search === '' && words === '' && !hasFields && (
        <EmptyState message="Choose a search type and type something to find titles." />
      )}

      {loading && <LoadingSpinner label="Searching titles..." />}

      {error && <ErrorAlert message={error} />}

      {data && data.items.length === 0 && (
        <EmptyState message="No titles found.">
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
