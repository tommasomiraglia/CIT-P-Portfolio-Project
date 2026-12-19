import { useMemo } from 'react'
import { Card } from 'react-bootstrap'
import { Link } from 'react-router'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import { useRequiredUser } from '../context/useAuth'
import type { User } from '../domain/user'
import { useResource } from '../hooks/useResource'
import { getUser } from '../services/userService'

// /account: the "Profile" section of the account area
function AccountPage() {
  const user = useRequiredUser()
  const load = useMemo(() => (signal: AbortSignal) => getUser(user.id, signal), [user.id])
  const { data: profile, loading, error } = useResource<User>(load)

  return (
    <Card className="account-panel">
      <Card.Body>
        <h2 className="account-panel-title">Profile</h2>
        {loading && <LoadingSpinner label="Loading account details..." />}
        {error && <ErrorAlert message={error} />}
        {profile && (
          <>
            <dl className="profile-details">
              <dt>Username</dt>
              <dd>{profile.username}</dd>
              <dt>E-mail</dt>
              <dd>{profile.email}</dd>
              <dt>Phone number</dt>
              <dd>{profile.phoneNumber ?? <span className="text-secondary">Not provided</span>}</dd>
            </dl>
            <Link className="btn btn-outline-dark" to="/account/edit">
              Edit profile
            </Link>
          </>
        )}
      </Card.Body>
    </Card>
  )
}

export default AccountPage
