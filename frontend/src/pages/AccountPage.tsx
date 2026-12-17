import { Card } from 'react-bootstrap'
import { Link } from 'react-router'
import { useAuth } from '../context/useAuth'

function AccountPage() {
  const { user } = useAuth()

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
          <p>Choose the genres you love and we will keep them saved here.</p>
          <Link className="btn btn-primary" to="/genres">Manage favourite genres</Link>
          <Link className="btn btn-outline-primary ms-2" to="/account/ratings">My ratings</Link>
        </Card.Body>
      </Card>
    </section>
  )
}

export default AccountPage
