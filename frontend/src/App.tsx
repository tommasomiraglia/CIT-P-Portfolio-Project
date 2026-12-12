import { Container } from 'react-bootstrap'
import { Route, Routes } from 'react-router'
import AppNavbar from './components/AppNavbar'
import AccountPage from './pages/AccountPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import PeoplePage from './pages/PeoplePage'
import PersonDetailPage from './pages/PersonDetailPage'
import RegisterPage from './pages/RegisterPage'
import TitleDetailPage from './pages/TitleDetailPage'
import TitlesPage from './pages/TitlesPage'
import WordsPage from './pages/WordsPage'

function App() {
  return (
    <>
      <AppNavbar />

      <Container>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/titles" element={<TitlesPage />} />
          <Route path="/titles/:titleId" element={<TitleDetailPage />} />
          <Route path="/people" element={<PeoplePage />} />
          <Route path="/people/:personId" element={<PersonDetailPage />} />
          <Route path="/words" element={<WordsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Container>
    </>
  )
}

export default App
