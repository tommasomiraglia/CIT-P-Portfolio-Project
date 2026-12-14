const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w342'

type TmdbFindResponse = {
  person_results: Array<{
    profile_path: string | null
  }>
}

export async function getTmdbPersonImage(
  imdbPersonId: string,
  signal?: AbortSignal,
): Promise<string | null> {
  if (!TMDB_API_KEY) {
    throw new Error('Set VITE_TMDB_API_KEY in frontend/.env to load TMDB portraits.')
  }

  const query = new URLSearchParams({
    api_key: TMDB_API_KEY,
    external_source: 'imdb_id',
  })
  const response = await fetch(
    `https://api.themoviedb.org/3/find/${encodeURIComponent(imdbPersonId)}?${query}`,
    { signal },
  )

  if (!response.ok) {
    throw new Error(`TMDB request failed with status ${response.status}`)
  }

  const data = (await response.json()) as TmdbFindResponse
  const profilePath = data.person_results[0]?.profile_path
  return profilePath ? `${TMDB_IMAGE_BASE_URL}${profilePath}` : null
}
