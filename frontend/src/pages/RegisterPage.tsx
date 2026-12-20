import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Card, Form, InputGroup } from 'react-bootstrap'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import CountryCodePicker from '../components/CountryCodePicker'
import { useAuth } from '../context/useAuth'
import { login, register } from '../services/authService'
import { buildPhoneNumber, DEFAULT_COUNTRY } from '../services/phoneNumber'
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
  // Optional: the country of the calling code, and the number typed after it
  const [phoneCountry, setPhoneCountry] = useState(DEFAULT_COUNTRY)
  const [phone, setPhone] = useState('')
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const next = returnPath(location.state)

  if (user !== null && !submitting) {
    return <Navigate to={next} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // Checked before anything is sent, so a mistyped number never creates the account
    const phoneNumber = buildPhoneNumber(phoneCountry, phone)
    if (!phoneNumber.ok) {
      setPhoneError(phoneNumber.error)
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await register(username.trim(), email.trim(), password, phoneNumber.value)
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
            <Form.Group className="mb-3" controlId="register-phone">
              <Form.Label>
                Phone number <span className="text-secondary fw-normal">(optional)</span>
              </Form.Label>
              <InputGroup hasValidation>
                <CountryCodePicker
                  value={phoneCountry}
                  onChange={(iso) => {
                    setPhoneCountry(iso)
                    setPhoneError(null)
                  }}
                  disabled={submitting}
                />
                <Form.Control
                  type="tel"
                  autoComplete="tel-national"
                  inputMode="tel"
                  maxLength={30}
                  placeholder="12 34 56 78"
                  value={phone}
                  isInvalid={phoneError !== null}
                  onChange={(event) => {
                    setPhone(event.target.value)
                    setPhoneError(null)
                  }}
                />
                <Form.Control.Feedback type="invalid">{phoneError}</Form.Control.Feedback>
              </InputGroup>
              <Form.Text>Pick your country code, or type the full number starting with +.</Form.Text>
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
