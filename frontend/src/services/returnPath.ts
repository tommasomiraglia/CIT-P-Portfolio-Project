// ProtectedRoute and the Bookmark button send a visitor to /login with
// state { from: location }. Login and register send them back there afterwards.

const DEFAULT_PATH = '/account'

// Reads the "from" location out of router state, which can be anything (another page
// may have put other state there), so every part is checked
export function returnPath(state: unknown): string {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return DEFAULT_PATH
  }
  const from: unknown = state.from
  if (typeof from !== 'object' || from === null || !('pathname' in from)) {
    return DEFAULT_PATH
  }
  const { pathname } = from
  // Only paths inside this app: never "//evil.example", and never back to login itself
  if (
    typeof pathname !== 'string' ||
    !pathname.startsWith('/') ||
    pathname.startsWith('//') ||
    pathname === '/login' ||
    pathname === '/register'
  ) {
    return DEFAULT_PATH
  }
  const search = 'search' in from && typeof from.search === 'string' ? from.search : ''
  return `${pathname}${search}`
}
