import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { organizationsApi } from '../api/organizations'
import { useAuthStore } from '../store/authStore'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const accessToken = useAuthStore((state) => state.accessToken)
  const activeOrganizationId = useAuthStore((state) => state.activeOrganizationId)
  const setActiveOrganization = useAuthStore((state) => state.setActiveOrganization)
  const clearSession = useAuthStore((state) => state.clearSession)
  const [validated, setValidated] = useState(false)

  useEffect(() => {
    if (!accessToken) return
    organizationsApi.list().then((organizations) => {
      if (!organizations.length) {
        clearSession()
        return
      }
      const valid = organizations.some((organization) => organization.id === activeOrganizationId)
      if (!valid) setActiveOrganization(organizations[0].id)
      setValidated(true)
    }).catch(() => {
      setValidated(true)
    })
  }, [accessToken, activeOrganizationId, clearSession, setActiveOrganization])

  if (!accessToken) return <Navigate to="/login" replace />
  if (!validated) return <div className="grid min-h-screen place-items-center bg-[#FAFAFA] text-sm text-slate-600">Restoring your tenant session...</div>
  return <>{children}</>
}
