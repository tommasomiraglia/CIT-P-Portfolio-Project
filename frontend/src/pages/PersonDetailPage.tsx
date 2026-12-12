import { useParams } from 'react-router'

function PersonDetailPage() {
  const { personId } = useParams()

  return <h1>Person {personId}</h1>
}

export default PersonDetailPage
