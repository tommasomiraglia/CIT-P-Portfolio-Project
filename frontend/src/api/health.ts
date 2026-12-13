const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'

export type HealthResult = {
  status: number
  body: unknown
}

export async function checkHealth(): Promise<HealthResult> {
  const response = await fetch(`${API_BASE_URL}/api/health`)
  const body: unknown = await response.json().catch(() => null)
  return { status: response.status, body }
}
