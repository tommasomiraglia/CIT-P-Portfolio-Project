import { Spinner } from 'react-bootstrap'

type LoadingSpinnerProps = {
  label?: string
}

function LoadingSpinner({ label = 'Loading...' }: LoadingSpinnerProps) {
  return (
    <div className="text-center my-5" role="status">
      <Spinner animation="border" aria-hidden="true" />
      <div className="mt-2 text-muted">{label}</div>
    </div>
  )
}

export default LoadingSpinner
