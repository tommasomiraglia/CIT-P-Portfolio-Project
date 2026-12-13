import type { ReactNode } from 'react'

type EmptyStateProps = {
  message: string
  children?: ReactNode
}

function EmptyState({ message, children }: EmptyStateProps) {
  return (
    <div className="text-center text-muted my-5">
      <p className="lead mb-2">{message}</p>
      {children}
    </div>
  )
}

export default EmptyState
