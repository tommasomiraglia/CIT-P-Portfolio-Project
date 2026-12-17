import { useState } from 'react'
import { Button, Form, InputGroup } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'

function HomePage() {
  const [searchText, setSearchText] = useState('')
  const navigate = useNavigate()
  const { user } = useAuth()

  function handleSubmit() {
    const text = searchText.trim()
    if (text === '') return
    navigate(`/titles?search=${encodeURIComponent(text)}`)
  }

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">A world of stories</p>
          <h1>Find your next favourite.</h1>
          <p className="hero-description">
            Explore films and series, discover the people behind them, and follow the
            words and genres that catch your eye.
          </p>
          <Form
            className="home-search"
            onSubmit={(event) => {
              event.preventDefault()
              handleSubmit()
            }}
          >
            <InputGroup size="lg">
              <Form.Control
                type="search"
                placeholder="Search a title or a plot word"
                aria-label="Search titles"
                maxLength={200}
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
              />
              <Button type="submit" variant="primary">Search</Button>
            </InputGroup>
          </Form>
          <p className="search-hint">Try a title, an actor, or a word from the story.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-ticket">
            <span>NOW SHOWING</span>
            <strong>Stories<br />worth finding.</strong>
            <i />
          </div>
        </div>
      </section>

      {user && (
        <section className="home-shortcuts" aria-label="Your shortcuts">
          <Link className="home-shortcut" to="/account/ratings">My ratings</Link>
          <Link className="home-shortcut" to="/account/bookmarks">My bookmarks</Link>
          <Link className="home-shortcut" to="/account/history">Search history</Link>
        </section>
      )}

      <section className="home-discover" aria-labelledby="discover-heading">
        <div>
          <p className="eyebrow">Keep exploring</p>
          <h2 id="discover-heading">Go beyond the search.</h2>
        </div>
        <div className="discover-grid">
          <Link className="discover-card" to="/people">
            <span className="discover-symbol" aria-hidden="true">01</span>
            <span>
              <strong>Meet the people</strong>
              <small>Actors, creators, and collaborators</small>
            </span>
            <span className="discover-arrow" aria-hidden="true">→</span>
          </Link>
          <Link className="discover-card" to="/genres">
            <span className="discover-symbol" aria-hidden="true">02</span>
            <span>
              <strong>Browse genres</strong>
              <small>Find stories by the feeling you want</small>
            </span>
            <span className="discover-arrow" aria-hidden="true">→</span>
          </Link>
          <Link className="discover-card" to="/words">
            <span className="discover-symbol" aria-hidden="true">03</span>
            <span>
              <strong>Explore words</strong>
              <small>Follow themes through the catalogue</small>
            </span>
            <span className="discover-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  )
}

export default HomePage
