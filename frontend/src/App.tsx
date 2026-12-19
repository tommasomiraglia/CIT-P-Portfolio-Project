import { Container } from 'react-bootstrap'
import { Route, Routes } from 'react-router'
import AccountLayout from './components/AccountLayout'
import AppNavbar from './components/AppNavbar'
import ProtectedRoute from './components/ProtectedRoute'
import SessionCheck from './components/SessionCheck'
import { AuthProvider } from './context/AuthContext'
import AccountEditPage from './pages/AccountEditPage'
import AccountPage from './pages/AccountPage'
import FavouriteGenresPage from './pages/FavouriteGenresPage'
import GenresPage from './pages/GenresPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import MyBookmarksPage from './pages/MyBookmarksPage'
import MyRatingsPage from './pages/MyRatingsPage'
import NotFoundPage from './pages/NotFoundPage'
import PeoplePage from './pages/PeoplePage'
import PersonDetailPage from './pages/PersonDetailPage'
import RegisterPage from './pages/RegisterPage'
import SearchHistoryPage from './pages/SearchHistoryPage'
import TitleDetailPage from './pages/TitleDetailPage'
import TitlesPage from './pages/TitlesPage'
import WordsPage from './pages/WordsPage'

function App() {
  return (
    <AuthProvider>
      <SessionCheck />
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

          {/* Logged in only. Each section is its own page with the account sidebar */}
          <Route element={<ProtectedRoute />}>
            <Route path="/account" element={<AccountLayout />}>
              <Route index element={<AccountPage />} />
              <Route path="edit" element={<AccountEditPage />} />
              <Route path="ratings" element={<MyRatingsPage />} />
              <Route path="bookmarks" element={<MyBookmarksPage />} />
              <Route path="history" element={<SearchHistoryPage />} />
              <Route path="genres" element={<FavouriteGenresPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Container>
    </AuthProvider>
  )
}

export default App
