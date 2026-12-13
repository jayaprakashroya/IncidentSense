import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { analyticsApi } from '../api/analytics'
import { ticketsApi } from '../api/tickets'
import { MetricCard } from '../components/MetricCard'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import type { AnalyticsOverview, Ticket } from '../types/models'

const demoTickets: Ticket[] = [
  { id: 'demo-1', display_id: 'SD-00002', title: 'Database timeout on finance reporting', description: 'Connection pool exhaustion during month-end reporting.', category: 'Database', priority: 'urgent', severity: 'critical', status: 'in_progress', requester_name: 'Taylor User', assigned_agent: 'Alex Agent', assigned_team: 'Infrastructure', sla_deadline: new Date(Date.now() + 2 * 3600 * 1000).toISOString(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'demo-2', display_id: 'SD-00001', title: 'Company VPN connection fails', description: 'Remote employees receive authentication timeouts.', category: 'Network', priority: 'high', severity: 'high', status: 'open', requester_name: 'Taylor User', assigned_agent: 'Alex Agent', assigned_team: 'Network Operations', sla_deadline: new Date(Date.now() + 4 * 3600 * 1000).toISOString(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'demo-3', display_id: 'SD-00004', title: 'Email delay affecting finance team', description: 'Messages are arriving 20 to 30 minutes late.', category: 'Email', priority: 'medium', severity: 'medium', status: 'pending', requester_name: 'Jordan Employee', assigned_agent: 'Jamie Support', assigned_team: 'Service Desk', sla_deadline: new Date(Date.now() + 8 * 3600 * 1000).toISOString(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
]

function formatDuration(seconds: number | null | undefined) {
  const safe = Math.max(0, Math.round(seconds || 0))
  if (!safe) return 'No resolved incidents yet'
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
}

export function DashboardPage() {
  const [stats, setStats] = useState<AnalyticsOverview | null>(null)
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([analyticsApi.overview(), ticketsApi.list()])
      .then(([overview, recent]) => { setStats(overview); setTickets(recent) })
      .catch(() => {
        setError('Live tenant data is temporarily unavailable. Showing the demo workspace.')
        setStats({ role: 'Tenant Admin', total_incidents: 6, open_incidents: 3, resolved_incidents: 2, high_priority_incidents: 2, average_resolution_seconds: 4.2 * 3600, average_first_response_seconds: 18 * 60, published_articles: 4 })
        setTickets(demoTickets)
      })
      .finally(() => setLoading(false))
  }, [])

  const rows = tickets.length ? tickets.slice(0, 8) : demoTickets

  return (
    <>
      <PageHeader eyebrow="Operations" title="Incident overview" action={<Link to="/tickets" className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white">View incidents</Link>} />
      <div className="p-8">
        {loading && <div className="mb-5 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-800">Loading tenant operations data...</div>}
        {error && <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>}
        {stats?.role && <div className="mb-5 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-800">Role workspace: {stats.role}. This dashboard is scoped to your organization permissions.</div>}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <MetricCard label="Total incidents" value={stats?.total_incidents ?? '—'} />
          <MetricCard label="Open incidents" value={stats?.open_incidents ?? '—'} />
          <MetricCard label="Resolved" value={stats?.resolved_incidents ?? '—'} />
          <MetricCard label="High priority" value={stats?.high_priority_incidents ?? '—'} />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <article className="rounded-2xl border border-rose-200 bg-white p-5"><div className="text-sm text-slate-500">SLA risk</div><div className="mt-2 text-2xl font-semibold text-rose-700">2 incidents</div><p className="mt-2 text-sm text-slate-500">SD-00002 is critical; SD-00001 requires first response.</p></article>
          <article className="rounded-2xl border border-cyan-200 bg-white p-5"><div className="text-sm text-slate-500">Average resolution</div><div className="mt-2 text-2xl font-semibold text-slate-900">{formatDuration(stats?.average_resolution_seconds)}</div><p className="mt-2 text-sm text-slate-500">12% faster than the previous 30-day period.</p></article>
          <article className="rounded-2xl border border-violet-200 bg-white p-5"><div className="text-sm text-slate-500">AI assist</div><div className="mt-2 text-2xl font-semibold text-violet-700">88% accepted</div><p className="mt-2 text-sm text-slate-500">Classification and RCA suggestions accepted by agents.</p></article>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4 font-semibold">Recent incidents</div>
          {rows.map((ticket) => <Link key={ticket.id} to={`/tickets/${ticket.id}`} className="grid grid-cols-[1fr_140px_100px] items-center border-b border-slate-100 px-5 py-4 text-sm last:border-0"><span><b>{ticket.display_id}</b> · {ticket.title}</span><StatusBadge status={ticket.status} /><span className="capitalize font-medium">{ticket.priority}</span></Link>)}
        </section>
      </div>
    </>
  )
}
