import { useParams } from 'react-router'

function TitleDetailPage() {
  const { titleId } = useParams()

  return <h1>Title {titleId}</h1>
}

export default TitleDetailPage
