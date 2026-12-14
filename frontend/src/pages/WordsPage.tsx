import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Form, InputGroup } from 'react-bootstrap'
import { Link, useSearchParams } from 'react-router'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import { usePagedResource } from '../hooks/usePagedResource'
import { parsePage } from '../services/paging'
import { searchRelatedWords } from '../services/titleService'

type WordSearchFormProps = {
  initialWords: string
  onSearch: (query: string) => void
}

function WordSearchForm({ initialWords, onSearch }: WordSearchFormProps) {
  const [searchText, setSearchText] = useState(initialWords)

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = searchText.split(',').map((word) => word.trim()).filter(Boolean).join(',')
    if (query === '') return
    onSearch(query)
  }

  return (
    <Form className="search-panel mb-4" onSubmit={submitSearch}>
      <Form.Label htmlFor="word-search" className="visually-hidden">
        Enter one or more keywords
      </Form.Label>
      <InputGroup>
        <Form.Control
          id="word-search"
          placeholder="Try: space, adventure"
          aria-label="Keywords to find related words"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <Button type="submit">Find related words</Button>
      </InputGroup>
      <Form.Text>Separate multiple keywords with commas.</Form.Text>
    </Form>
  )
}

function WordsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const words = (searchParams.get('words') ?? '').trim()
  const page = parsePage(searchParams.get('page'))

  const load = useMemo(
    () => (words === '' ? null : (signal: AbortSignal) => searchRelatedWords(words, page, signal)),
    [page, words],
  )
  const { data, loading, error } = usePagedResource(load)

  function submitSearch(query: string) {
    setSearchParams({ words: query })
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
          <p className="eyebrow">Follow the themes</p>
          <h1>Explore words</h1>
          <p className="text-secondary mb-0">
            Find words that often appear in titles alongside your keywords.
          </p>
        </div>
      </header>

      <WordSearchForm key={words} initialWords={words} onSearch={submitSearch} />

      {words === '' && <EmptyState message="Enter a keyword to see related themes." />}
      {loading && <LoadingSpinner label="Finding related words..." />}
      {error && <ErrorAlert message={error} />}
      {data && data.items.length === 0 && (
        <EmptyState message={`No related words found for "${words}".`} />
      )}
      {data && data.items.length > 0 && (
        <>
          <p className="text-secondary small">
            Words related to <strong>{words}</strong>
          </p>
          <div className="word-chip-list">
            {data.items.map((item) => (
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

export default WordsPage
