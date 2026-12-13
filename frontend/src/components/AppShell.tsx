import type { ChangeEvent, ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { organizationsApi } from '../api/organizations'
import { useWebSocket } from '../hooks/useWebSocket'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import { NotificationBell } from './NotificationBell'

interface OrganizationContext {
  id: string
  name: string
  role: string
}

export function AppShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const clearSession = useAuthStore((state) => state.clearSession)
  const activeOrganizationId = useAuthStore((state) => state.activeOrganizationId)
  const setActiveOrganization = useAuthStore((state) => state.setActiveOrganization)
  const [organizations, setOrganizations] = useState<OrganizationContext[]>([])
  const [currentUser, setCurrentUser] = useState<{ name?: string; email?: string } | null>(null)
  const { connected, lastEvent } = useWebSocket(activeOrganizationId)
  const theme = useUIStore((state) => state.theme)
  const setTheme = useUIStore((state) => state.setTheme)

  useEffect(() => {
    organizationsApi.currentUser().then((user) => {
      setCurrentUser({ name: user.name, email: user.email })
      setOrganizations(user.organizations || [])
    }).catch(() => {
      setOrganizations([{ id: 'demo', name: 'IncidentSense Demo', role: 'Tenant Admin' }])
      setCurrentUser({ name: 'Demo Administrator', email: 'demo-admin@incidentsense.local' })
    })
  }, [])

  const activeOrganization = organizations.find((organization) => organization.id === activeOrganizationId) || organizations[0]
  const role = activeOrganization?.role || 'Tenant Admin'
  const isRequester = role === 'End User / Requester'
  const isAgent = role === 'Support Agent'
  const isManager = role === 'Manager / Team Lead'
  const isAdmin = role === 'Tenant Admin' || role === 'Super Admin'

  function logout() {
    clearSession()
    window.dispatchEvent(new Event('incident-sense-auth-changed'))
    navigate('/login')
  }

  function switchOrganization(event: ChangeEvent<HTMLSelectElement>) {
    setActiveOrganization(event.target.value)
    window.location.reload()
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      <aside className="fixed inset-y-0 left-0 z-20 w-64 border-r border-[#E4E4E7] bg-white p-5 text-[#111827] flex flex-col">
        <Link to="/" className="flex items-center gap-3 px-2 py-2 text-lg font-semibold">
          <span className="grid size-9 place-items-center rounded-xl bg-[#1D4ED8] text-white">I</span>
          IncidentSense
        </Link>

        {organizations.length > 1 && (
          <select value={activeOrganization?.id || ''} onChange={switchOrganization} className="mt-5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2.5 text-xs font-semibold text-[#4B5563]">
            {organizations.map((organization) => <option key={organization.id} value={organization.id}>{organization.name}</option>)}
          </select>
        )}

        <nav className="mt-6 space-y-1">
          <Link className="block rounded-xl bg-[#EEF2FF] px-3 py-2.5 text-sm font-semibold text-[#3730A3]" to="/dashboard">Overview</Link>
          <Link className="block rounded-xl px-3 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFAFA]" to="/tickets">{isRequester ? 'My tickets' : 'Incidents'}</Link>
          <Link className="block rounded-xl px-3 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFAFA]" to="/knowledge">Knowledge base</Link>
          {!isRequester && <Link className="block rounded-xl px-3 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFAFA]" to="/knowledge/upload">Documents</Link>}
          {!isRequester && <Link className="block rounded-xl px-3 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFAFA]" to="/ai">AI intelligence</Link>}
          {(isAgent || isManager || isAdmin) && <Link className="block rounded-xl px-3 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFAFA]" to="/incident-intelligence">Clusters</Link>}
          {(isManager || isAdmin) && <Link className="block rounded-xl px-3 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFAFA]" to="/major-incidents">Major incidents</Link>}
          {(isManager || isAdmin) && <Link className="block rounded-xl px-3 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFAFA]" to="/analytics">Analytics</Link>}
          {isAdmin && <Link className="block rounded-xl px-3 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFAFA]" to="/settings">Users & settings</Link>}
          <Link className="block rounded-xl px-3 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFAFA]" to="/ai/conversation">AI conversation</Link>
          {!isRequester && <Link className="block rounded-xl px-3 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFAFA]" to="/ai/voice">Voice ticket</Link>}
          {(isManager || isAdmin) && <Link className="block rounded-xl px-3 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFAFA]" to="/post-mortem">Post-mortems</Link>}
          <Link className="block rounded-xl px-3 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFAFA]" to="/csat">CSAT feedback</Link>
        </nav>

        <div className="mt-auto">
          <NotificationBell />
          <div className="mt-3 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs text-[#4B5563]">
            <span className={`mr-2 inline-block size-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            {connected ? 'Live updates connected' : 'Connecting live updates'}
            {lastEvent ? <div className="mt-2 truncate">Latest: {String((lastEvent as { event_type?: string }).event_type || 'event')}</div> : null}
          </div>
          <div className="mt-3 rounded-xl border border-[#E4E4E7] px-3 py-3">
            <div className="truncate text-sm font-semibold">{currentUser?.name || 'Demo user'}</div>
            <div className="mt-1 truncate text-xs text-[#4B5563]">{role}</div>
          </div>
          <button type="button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="mt-3 w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs text-[#4B5563]">{theme === 'light' ? 'Dark theme' : 'Light theme'}</button>
          <button onClick={logout} className="mt-3 w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-sm text-[#4B5563]">Sign out</button>
        </div>
      </aside>
      <main className="ml-64 min-h-screen">{children}</main>
    </div>
  )
}
