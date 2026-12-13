import { useEffect, useState } from 'react'
import type { Page } from '../domain/page'

export type PageLoader<T> = (signal: AbortSignal) => Promise<Page<T>>

type Result<T> = {
  load: PageLoader<T>
  data: Page<T> | null
  error: string | null
}

export type PagedResource<T> = {
  data: Page<T> | null
  loading: boolean
  error: string | null
}

export function usePagedResource<T>(load: PageLoader<T> | null): PagedResource<T> {
  const [result, setResult] = useState<Result<T> | null>(null)

  useEffect(() => {
    if (load === null) return

    const controller = new AbortController()

    load(controller.signal)
      .then((data) => setResult({ load, data, error: null }))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        const message = err instanceof Error ? err.message : String(err)
        setResult({ load, data: null, error: message })
      })

    return () => controller.abort()
  }, [load])

  const current = load !== null && result?.load === load ? result : null

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: load !== null && current === null,
  }
}
