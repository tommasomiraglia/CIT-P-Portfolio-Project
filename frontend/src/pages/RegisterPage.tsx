import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Card, Form } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'
import { login, register } from '../services/authService'

function RegisterPage() {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await register(username.trim(), email.trim(), password)
      const result = await login(username.trim(), password)
      signIn(result.token, { id: result.user.id, username: result.user.username })
      navigate('/account')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <Card className="auth-card">
        <Card.Body>
          <p className="eyebrow">Join Movie Explorer</p>
          <h1>Create an account</h1>
          <p className="text-secondary">Save your tastes and make the app your own.</p>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="register-username">
              <Form.Label>Username</Form.Label>
              <Form.Control
                autoComplete="username"
                minLength={3}
                maxLength={30}
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
              <Form.Text>3-30 letters, numbers, dots, underscores or hyphens.</Form.Text>
            </Form.Group>
            <Form.Group className="mb-3" controlId="register-email">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-4" controlId="register-password">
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
              <Form.Text>Use at least 8 characters.</Form.Text>
            </Form.Group>
            <Button className="w-100" type="submit" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create account'}
            </Button>
          </Form>
          <p className="text-secondary mt-4 mb-0 text-center">
            Already registered? <Link to="/login">Log in</Link>
          </p>
        </Card.Body>
      </Card>
    </section>
  )
}

export default RegisterPage
