import { useEffect, useState } from 'react'
import { getTmdbPersonImage } from '../services/tmdbService'

type PersonPortraitProps = {
  personId: string
  personName: string
}

function PersonPortrait({ personId, personName }: PersonPortraitProps) {
  const [portrait, setPortrait] = useState<{
    personId: string
    imageUrl: string | null
    message: string
  } | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    getTmdbPersonImage(personId, controller.signal)
      .then((url) => {
        setPortrait({
          personId,
          imageUrl: url,
          message: url ? '' : 'No TMDB portrait found',
        })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setPortrait({
          personId,
          imageUrl: null,
          message: error instanceof Error ? error.message : 'TMDB portrait unavailable',
        })
      })

    return () => controller.abort()
  }, [personId])

  const currentPortrait = portrait?.personId === personId ? portrait : null

  return (
    <div className="person-portrait" aria-label={`${personName} portrait`}>
      {currentPortrait?.imageUrl ? (
        <img src={currentPortrait.imageUrl} alt={`Portrait of ${personName}`} />
      ) : (
        <div className="portrait-placeholder">
          <span aria-hidden="true">{personName.trim().charAt(0).toUpperCase()}</span>
          <small>{currentPortrait?.message ?? 'Loading portrait...'}</small>
        </div>
      )}
    </div>
  )
}

export default PersonPortrait
