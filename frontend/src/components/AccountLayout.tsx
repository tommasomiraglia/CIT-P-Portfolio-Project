import { Col, Nav, Row } from 'react-bootstrap'
import { NavLink, Outlet } from 'react-router'
import { ACCOUNT_SECTIONS } from './accountSections'

// The sidebar next to the section that is open. Rendered by the /account route, which
// sits inside <ProtectedRoute>, so every section can assume a logged-in user
function AccountLayout() {
  return (
    <Row className="account-area g-4">
      <Col md={3} lg={2} as="nav" aria-label="Account sections">
        <Nav className="account-sidebar flex-md-column">
          {ACCOUNT_SECTIONS.map((section) => (
            <NavLink
              key={section.to}
              to={section.to}
              end={section.end}
              className="account-sidebar-link"
            >
              {section.label}
            </NavLink>
          ))}
        </Nav>
      </Col>
      <Col md={9} lg={10}>
        <Outlet />
      </Col>
    </Row>
  )
}

export default AccountLayout
