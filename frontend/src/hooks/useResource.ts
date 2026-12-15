import { useEffect, useState } from 'react'

export type ResourceLoader<T> = (signal: AbortSignal) => Promise<T>

type Result<T> = {
  load: ResourceLoader<T>
  data: T | null
  error: string | null
}

export type Resource<T> = {
  data: T | null
  loading: boolean
  error: string | null
}

export function useResource<T>(load: ResourceLoader<T> | null): Resource<T> {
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
