// The sections of the account area. Each one is its own page under /account
// (Figma frame "06-account-area"). The sidebar and the navbar's user menu both list them
export const ACCOUNT_SECTIONS = [
  { to: '/account', label: 'Profile', end: true },
  { to: '/account/ratings', label: 'My ratings', end: false },
  { to: '/account/bookmarks', label: 'My bookmarks', end: false },
  { to: '/account/history', label: 'Search history', end: false },
  { to: '/account/genres', label: 'Favourite genres', end: false },
] as const
