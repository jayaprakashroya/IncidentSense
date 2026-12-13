import { create } from 'zustand'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  activeOrganizationId: string | null
  setSession: (accessToken: string, refreshToken: string) => void
  setActiveOrganization: (organizationId: string) => void
  clearSession: () => void
  hydrate: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: localStorage.getItem('incident_sense_access_token') || localStorage.getItem('smartdesk_access_token'),
  refreshToken: localStorage.getItem('incident_sense_refresh_token') || localStorage.getItem('smartdesk_refresh_token'),
  activeOrganizationId: localStorage.getItem('incident_sense_organization') || localStorage.getItem('smartdesk_organization'),
  setSession: (accessToken, refreshToken) => {
    localStorage.setItem('incident_sense_access_token', accessToken)
    localStorage.setItem('incident_sense_refresh_token', refreshToken)
    set({ accessToken, refreshToken })
  },
  setActiveOrganization: (organizationId) => {
    localStorage.setItem('incident_sense_organization', organizationId)
    set({ activeOrganizationId: organizationId })
  },
  clearSession: () => {
    localStorage.removeItem('incident_sense_access_token')
    localStorage.removeItem('incident_sense_refresh_token')
    localStorage.removeItem('incident_sense_organization')
    localStorage.removeItem('smartdesk_access_token')
    localStorage.removeItem('smartdesk_refresh_token')
    localStorage.removeItem('smartdesk_organization')
    set({ accessToken: null, refreshToken: null, activeOrganizationId: null })
  },
  hydrate: () => set({
    accessToken: localStorage.getItem('incident_sense_access_token'),
    refreshToken: localStorage.getItem('incident_sense_refresh_token'),
    activeOrganizationId: localStorage.getItem('incident_sense_organization'),
  }),
}))
