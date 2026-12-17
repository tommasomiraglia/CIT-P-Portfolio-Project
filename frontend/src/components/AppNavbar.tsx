import { useState } from 'react'
import { Button, Container, Form, Nav, Navbar } from 'react-bootstrap'
import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'

function AppNavbar() {
  const [searchText, setSearchText] = useState('')
  const navigate = useNavigate()
  const { user, signOut } = useAuth()

  function handleSearch() {
    const text = searchText.trim()
    if (text === '') return
    navigate(`/titles?search=${encodeURIComponent(text)}`)
  }

  return (
    <Navbar expand="lg" className="app-navbar" data-bs-theme="dark">
      <Container>
        <Link to="/" className="navbar-brand">
          <img
            src="/favicon.jpg"
            alt=""
            className="brand-mark"
            aria-hidden="true"
          />Movie Explorer
        </Link>

        <Navbar.Toggle aria-controls="main-navbar" />

        <Navbar.Collapse id="main-navbar">
          <Nav className="me-auto">
            <NavLink to="/titles" className="nav-link">Titles</NavLink>
            <NavLink to="/people" className="nav-link">People</NavLink>
            <NavLink to="/genres" className="nav-link">Genres</NavLink>
            <NavLink to="/words" className="nav-link">Words</NavLink>
          </Nav>

          <Form
            className="d-flex me-lg-3 my-2 my-lg-0"
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              handleSearch()
            }}
          >
            <Form.Control
              type="search"
              placeholder="Search titles"
              aria-label="Search titles"
              className="me-2"
              maxLength={200}
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
            <Button type="submit" variant="outline-light">
              Search
            </Button>
          </Form>

          {user ? (
            <div className="d-flex align-items-center gap-2">
              <Link to="/account" className="nav-link account-nav-link">
                {user.username}
              </Link>
              <Button variant="outline-light" size="sm" onClick={signOut}>
                Log out
              </Button>
            </div>
          ) : (
            <div className="d-flex gap-2">
              <Link to="/login" className="btn btn-outline-light">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </div>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}

export default AppNavbar
