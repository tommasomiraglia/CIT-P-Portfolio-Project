import { useEffect, useState } from 'react'
import { Card } from 'react-bootstrap'
import { Link } from 'react-router'
import { useAuth } from '../context/useAuth'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import type { User } from '../domain/user'
import { getUser } from '../services/userService'

function AccountPage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<User | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    const controller = new AbortController()

    getUser(user.id, controller.signal)
      .then(setProfile)
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : String(err))
      })

    return () => controller.abort()
  }, [user])

  if (!user) {
    return (
      <Card className="account-card">
        <Card.Body>
          <h1>My account</h1>
          <p>Log in to access your profile and saved preferences.</p>
          <Link className="btn btn-primary" to="/login">Log in</Link>
        </Card.Body>
      </Card>
    )
  }

  return (
    <section className="page-section">
      <p className="eyebrow">Your space</p>
      <h1>My account</h1>
      <Card className="account-card mt-4">
        <Card.Body>
          <p className="text-secondary mb-1">Signed in as</p>
          <h2 className="h4">{user.username}</h2>
          <p className="text-secondary small">Account #{user.id}</p>
          {error && <ErrorAlert message={error} />}
          {!profile && !error && <LoadingSpinner label="Loading account details..." />}
          {profile && (
            <dl className="mb-4">
              <dt>Email</dt>
              <dd>{profile.email}</dd>
              <dt>Phone number</dt>
              <dd>{profile.phoneNumber || 'Not provided'}</dd>
            </dl>
          )}
          <p>Choose the genres you love and we will keep them saved here.</p>
          <Link className="btn btn-primary" to="/genres">Manage favourite genres</Link>
          <Link className="btn btn-outline-primary ms-2" to="/account/ratings">My ratings</Link>
          <Link className="btn btn-outline-secondary ms-2" to="/account/edit">Edit account</Link>
        </Card.Body>
      </Card>
    </section>
  )
}

export default AccountPage
