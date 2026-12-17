import { startTransition, useState } from 'react'
import { Button, Container, Form, Nav, Navbar, NavDropdown } from 'react-bootstrap'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'
import { ACCOUNT_SECTIONS } from './accountSections'

function AppNavbar() {
  const [searchText, setSearchText] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const { user, signOut } = useAuth()

  function handleSearch() {
    const text = searchText.trim()
    if (text === '') return
    navigate(`/titles?search=${encodeURIComponent(text)}`)
  }

  // Go home and sign out in the same render. Signing out first would re-render the open
  // account page without a user, and ProtectedRoute would send it to the login page.
  // The router updates the location inside a transition, so the sign-out goes in one too
  function handleLogout() {
    navigate('/')
    startTransition(() => signOut())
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
            // Figma: one "username ▾" button that opens the account sections
            <Nav>
              <NavDropdown
                title={user.username}
                id="account-menu"
                align="end"
                className="account-menu"
              >
                {ACCOUNT_SECTIONS.map((section) => (
                  <NavDropdown.Item
                    key={section.to}
                    as={Link}
                    to={section.to}
                    active={location.pathname === section.to}
                  >
                    {section.label}
                  </NavDropdown.Item>
                ))}
                <NavDropdown.Divider />
                <NavDropdown.Item as="button" onClick={handleLogout}>
                  Log out
                </NavDropdown.Item>
              </NavDropdown>
            </Nav>
          ) : (
            // Figma: "Log in" as a plain link, "Register" as an outlined button.
            // Both carry the current page, so the user comes back here afterwards
            <div className="d-flex align-items-center gap-2">
              <Link to="/login" state={{ from: location }} className="nav-link">
                Log in
              </Link>
              <Link
                to="/register"
                state={{ from: location }}
                className="btn btn-outline-light"
              >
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
