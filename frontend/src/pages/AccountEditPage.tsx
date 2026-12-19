import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Card, Form } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth, useRequiredUser } from '../context/useAuth'
import type { User } from '../domain/user'
import { deleteUser, getUser, updateUser } from '../services/userService'

function AccountEditPage() {
  const navigate = useNavigate()
  const user = useRequiredUser()
  const { updateAuthUser, signOut } = useAuth()
  const [profile, setProfile] = useState<User | null>(null)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    getUser(user.id, controller.signal)
      .then((result) => {
        setProfile(result)
        setUsername(result.username)
        setEmail(result.email)
        setPhoneNumber(result.phoneNumber ?? '')
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : String(err))
      })

    return () => controller.abort()
  }, [user])

  const accountUser = user

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const updatedProfile = await updateUser(accountUser.id, {
        username: username.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim() || null,
      })
      setProfile(updatedProfile)
      setUsername(updatedProfile.username)
      setEmail(updatedProfile.email)
      setPhoneNumber(updatedProfile.phoneNumber ?? '')
      updateAuthUser({ id: updatedProfile.id, username: updatedProfile.username })
      navigate('/account')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete your account and all associated data? This cannot be undone.')) {
      return
    }

    setDeleting(true)
    setError(null)
    try {
      await deleteUser(accountUser.id)
      signOut()
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setDeleting(false)
    }
  }

  return (
    <Card className="account-panel">
        <Card.Body>
          <h2 className="account-panel-title">Edit profile</h2>
          {error && <ErrorAlert message={error} />}
          {!profile && !error && <LoadingSpinner label="Loading account details..." />}
          {profile && (
            <>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="account-username">
                  <Form.Label>Username</Form.Label>
                  <Form.Control
                    autoComplete="username"
                    minLength={3}
                    maxLength={30}
                    pattern="[A-Za-z0-9_.-]{3,30}"
                    required
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                  />
                </Form.Group>
                <Form.Group className="mb-3" controlId="account-email">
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
                <Form.Group className="mb-4" controlId="account-phone-number">
                  <Form.Label>Phone number</Form.Label>
                  <Form.Control
                    type="tel"
                    autoComplete="tel"
                    maxLength={30}
                    pattern="[0-9 +()-]{1,30}"
                    value={phoneNumber}
                    onChange={(event) => setPhoneNumber(event.target.value)}
                  />
                  <Form.Text>Leave blank to remove your phone number.</Form.Text>
                </Form.Group>
                <div className="d-flex flex-wrap gap-2">
                  <Button type="submit" variant="dark" disabled={submitting || deleting}>
                    {submitting ? 'Saving...' : 'Save changes'}
                  </Button>
                  <Link className="btn btn-outline-dark" to="/account">Cancel</Link>
                </div>
              </Form>

              <hr className="my-4" />
              <section aria-labelledby="delete-account-heading">
                <h2 className="h5" id="delete-account-heading">Delete account</h2>
                <p className="text-secondary">
                  Permanently delete your account and its associated data.
                </p>
                <Button
                  variant="outline-danger"
                  disabled={submitting || deleting}
                  onClick={() => void handleDelete()}
                >
                  {deleting ? 'Deleting account...' : 'Delete account'}
                </Button>
              </section>
            </>
          )}
        </Card.Body>
    </Card>
  )
}

export default AccountEditPage
