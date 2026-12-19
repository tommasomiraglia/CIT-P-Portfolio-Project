import { useEffect, useState } from 'react'
import { getToken } from '../api/token'
import { useAuth } from '../context/useAuth'
import { getUser } from '../services/userService'

// Keeps the logged-in state honest. Renders nothing.
//
// 1. At startup: holding a token does not mean being logged in (Lesson 06, slides 16-19);
//    it may have expired or its user may have been deleted. So when the app starts with a
//    saved login, ask the server once. GET /api/users/:id works as our "/auth/me": a valid
//    token gets the user back, an expired or invalid one gets 401. On a 401 the API client
//    clears the token and fires "auth:logout", and AuthProvider sets the user to null, so
//    the navbar and ProtectedRoute switch to logged out at once.
//
// 2. Across tabs: the token is saved in localStorage, which every tab of the app shares.
//    Logging out in one tab removes it for all of them, but the other tabs would still
//    show the user until they next talk to the server. The browser fires a "storage"
//    event in every other tab when localStorage changes, so those tabs log out too.
function SessionCheck() {
  const { user, signOut } = useAuth()
  // Only the login the app started with. A login made later was just checked by the server
  const [startUserId] = useState(() => user?.id ?? null)

  useEffect(() => {
    if (startUserId === null) return
    const controller = new AbortController()
    // A network error or a server error is not a reason to log out: ignore it, and the
    // next request decides
    getUser(startUserId, controller.signal).catch(() => {})
    return () => controller.abort()
  }, [startUserId])

  const loggedIn = user !== null

  useEffect(() => {
    if (!loggedIn) return
    function handleStorageChange() {
      // Another tab logged out (or the browser's site data was cleared)
      if (getToken() === null) signOut()
    }
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [loggedIn, signOut])

  return null
}

export default SessionCheck
