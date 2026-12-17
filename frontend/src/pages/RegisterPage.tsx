import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Card, Form } from 'react-bootstrap'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'
import { login, register } from '../services/authService'
import { returnPath } from '../services/returnPath'

// Figma frame "07-register". The rules are the API's (docs/api-design.md 4.5); the
// browser checks them first so most mistakes are shown without a round trip
function RegisterPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, signIn } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const next = returnPath(location.state)

  if (user !== null && !submitting) {
    return <Navigate to={next} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await register(username.trim(), email.trim(), password)
      // Registration answers with the user but no token, so log in right away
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
          <h1>Create an account</h1>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="register-username">
              <Form.Label>Username</Form.Label>
              <Form.Control
                autoComplete="username"
                autoFocus
                minLength={3}
                maxLength={30}
                pattern="[A-Za-z0-9_.\-]{3,30}"
                title="3 to 30 letters, digits, dots, underscores or hyphens"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="register-email">
              <Form.Label>E-mail</Form.Label>
              <Form.Control
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="register-password">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <Form.Text>8 to 128 characters</Form.Text>
            </Form.Group>
            {error && <Alert variant="danger">{error}</Alert>}
            <Button type="submit" variant="dark" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create account'}
            </Button>
          </Form>
          <p className="mt-3 mb-0">
            <Link to="/login" state={location.state}>
              Already registered? Log in
            </Link>
          </p>
        </Card.Body>
      </Card>
    </section>
  )
}

export default RegisterPage
