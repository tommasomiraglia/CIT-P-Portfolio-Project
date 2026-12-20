import { useState } from 'react'
import { Image } from 'react-bootstrap'

type TitlePosterProps = {
  // The poster's address from the API, or null when the title has none
  url: string | null
  title: string
}

// A title's poster, or a "No poster" box. The box is shown in two cases:
// - the title has no poster link at all, and
// - the link exists but the image cannot be loaded. Many links in the OMDB data point to
//   images that Amazon has since removed (404), and the browser would otherwise show its
//   broken-image icon and the alt text instead of a poster.
function TitlePoster({ url, title }: TitlePosterProps) {
  // The address that failed. Kept per address, so opening another title tries its poster
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (url === null || url === failedUrl) {
    return (
      <div
        className="bg-secondary-subtle border rounded d-flex align-items-center justify-content-center text-secondary"
        style={{ aspectRatio: '2 / 3' }}
        role="img"
        aria-label={`No poster for ${title}`}
      >
        No poster
      </div>
    )
  }

  return (
    <Image
      src={url}
      alt={`Poster for ${title}`}
      fluid
      rounded
      onError={() => setFailedUrl(url)}
    />
  )
}

export default TitlePoster
