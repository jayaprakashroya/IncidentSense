import { useEffect, useState } from 'react'
import { organizationsApi } from '../api/organizations'
import type { Organization } from '../types/models'

export function useOrganization() {
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    organizationsApi.list()
      .then(setOrganizations)
      .catch((requestError) => setError(requestError?.response?.data?.detail || 'Unable to load organizations'))
      .finally(() => setLoading(false))
  }, [])

  return { organizations, loading, error }
}
