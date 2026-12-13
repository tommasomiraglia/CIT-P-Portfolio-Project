export type ResourceRef = {
  url: string
  label: string
}

// The envelope of every list answer
export type Page<T> = {
  items: T[]
  page: number
  pageSize: number
  prev: string | null
  next: string | null
}

// The body of every error answer
export type ApiErrorBody = {
  error: {
    message: string
  }
}
