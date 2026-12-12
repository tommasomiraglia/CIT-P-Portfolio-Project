import { useState } from 'react'
import { Button, Form, InputGroup } from 'react-bootstrap'
import { useNavigate } from 'react-router'

function HomePage() {
  const [searchText, setSearchText] = useState('')
  const navigate = useNavigate()

  function handleSubmit() {
    const text = searchText.trim()
    if (text === '') return
    navigate(`/titles?search=${encodeURIComponent(text)}`)
  }

  return (
    <div className="text-center py-5">
      <h1 className="display-4 mb-3">Find any movie or TV series</h1>
      <p className="lead mb-4">
        Search by a word from the title or the plot.
      </p>

      <Form
        className="mx-auto"
        style={{ maxWidth: '700px' }}
        onSubmit={(event) => {
          event.preventDefault()
          handleSubmit()
        }}
      >
        <InputGroup size="lg">
          <Form.Control
            type="search"
            placeholder="For example: twilight zone"
            aria-label="Search titles"
            maxLength={200}
            autoFocus
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
          <Button type="submit" variant="primary">
            Search
          </Button>
        </InputGroup>
      </Form>
    </div>
  )
}

export default HomePage
