import { Alert } from 'react-bootstrap'

type ErrorAlertProps = {
  message: string
}

function ErrorAlert({ message }: ErrorAlertProps) {
  return (
    <Alert variant="danger" className="my-4">
      <Alert.Heading as="h2" className="h5">
        Something went wrong
      </Alert.Heading>
      <p className="mb-0">{message}</p>
    </Alert>
  )
}

export default ErrorAlert
