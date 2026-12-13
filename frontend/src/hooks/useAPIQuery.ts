import { useEffect, useState } from 'react'

export function useAPIQuery<T>(loader: () => Promise<T>, dependencies: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function reload() {
    setLoading(true)
    setError(null)
    try {
      setData(await loader())
    } catch (requestError: unknown) {
      const responseError = requestError as { response?: { data?: { detail?: string } } }
      setError(responseError.response?.data?.detail || 'Unable to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    reload()
  }, dependencies)

  return { data, loading, error, reload }
}
