import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Card, Form } from 'react-bootstrap'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'
import { login } from '../services/authService'
import { returnPath } from '../services/returnPath'

// Figma frame "05-login"
function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, signIn } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Where to go after logging in: the page that sent the user here, or the account
  const next = returnPath(location.state)

  // Already logged in, for example after pressing Back: nothing to do here
  if (user !== null && !submitting) {
    return <Navigate to={next} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const result = await login(username.trim(), password)
      signIn(result.token, { id: result.user.id, username: result.user.username })
      navigate(next, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <Card className="auth-card">
        <Card.Body>
          <h1>Log in</h1>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="login-username">
              <Form.Label>Username</Form.Label>
              <Form.Control
                autoComplete="username"
                autoFocus
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="login-password">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </Form.Group>
            {error && <Alert variant="danger">{error}</Alert>}
            <Button type="submit" variant="dark" disabled={submitting}>
              {submitting ? 'Logging in...' : 'Log in'}
            </Button>
          </Form>
          <p className="mt-3 mb-0">
            <Link to="/register" state={location.state}>
              No account? Register
            </Link>
          </p>
        </Card.Body>
      </Card>
    </section>
  )
}

export default LoginPage
