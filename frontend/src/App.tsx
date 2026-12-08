import { useEffect, useState } from 'react'
import { Alert, Container, Spinner } from 'react-bootstrap'
import { checkHealth, type HealthResult } from './api/health'

function App() {
  const [result, setResult] = useState<HealthResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    checkHealth()
      .then(setResult)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : String(err))
      })
  }, [])

  return (
    <Container className="py-5">
      <h1>Backend connection test</h1>

      {!result && !error && (
        <p>
          <Spinner animation="border" size="sm" /> Contacting the backend...
        </p>
      )}

      {error && (
        <Alert variant="danger">
          Could not reach the backend: {error}
        </Alert>
      )}

      {result && (
        <Alert variant={result.status === 200 ? 'success' : 'warning'}>
          Backend answered with status {result.status}
          <pre className="mb-0 mt-2">{JSON.stringify(result.body, null, 2)}</pre>
        </Alert>
      )}
    </Container>
  )
}

export default App
