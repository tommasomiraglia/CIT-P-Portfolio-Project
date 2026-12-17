import { Container } from 'react-bootstrap'
import { Route, Routes } from 'react-router'
import AppNavbar from './components/AppNavbar'
import AccountPage from './pages/AccountPage'
import AccountEditPage from './pages/AccountEditPage'
import GenresPage from './pages/GenresPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import PeoplePage from './pages/PeoplePage'
import PersonDetailPage from './pages/PersonDetailPage'
import RegisterPage from './pages/RegisterPage'
import TitleDetailPage from './pages/TitleDetailPage'
import TitlesPage from './pages/TitlesPage'
import WordsPage from './pages/WordsPage'
import { AuthProvider } from './context/AuthContext'
import MyRatingsPage from './pages/MyRatingsPage'

function App() {
  return (
    <AuthProvider>
      <AppNavbar />
      <Container as="main" className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/titles" element={<TitlesPage />} />
          <Route path="/titles/:titleId" element={<TitleDetailPage />} />
          <Route path="/people" element={<PeoplePage />} />
          <Route path="/people/:personId" element={<PersonDetailPage />} />
          <Route path="/genres" element={<GenresPage />} />
          <Route path="/words" element={<WordsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/account/edit" element={<AccountEditPage />} />
          <Route path="/account/ratings" element={<MyRatingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Container>
    </AuthProvider>
  )
}

export default App
