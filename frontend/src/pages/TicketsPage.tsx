import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { organizationsApi } from '../api/organizations'
import { ticketsApi } from '../api/tickets'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import type { Ticket } from '../types/models'

export function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([
    { id: 'demo-1', display_id: 'SD-00001', title: 'Company VPN connection fails', description: 'Remote employees receive authentication timeouts.', category: 'Network', priority: 'high', severity: 'high', status: 'open', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'demo-2', display_id: 'SD-00002', title: 'Database timeout on finance reporting', description: 'Connection pool exhaustion during month-end reporting.', category: 'Database', priority: 'urgent', severity: 'critical', status: 'in_progress', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'demo-3', display_id: 'SD-00003', title: 'Laptop cannot access shared drive', description: 'A Windows laptop cannot map the finance shared drive.', category: 'Access', priority: 'medium', severity: 'medium', status: 'resolved', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  ])
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      let organizationId = localStorage.getItem('incident_sense_organization') || localStorage.getItem('smartdesk_organization')
      if (!organizationId) {
        const organizations = await organizationsApi.list()
        if (organizations.length) {
          organizationId = organizations[0].id
          localStorage.setItem('incident_sense_organization', organizationId)
          localStorage.setItem('smartdesk_organization', organizationId)
        }
      }
      setTickets(await ticketsApi.list())
    } catch (requestError: any) {
      setError(requestError?.response?.data?.detail || requestError?.message || 'Unable to load incidents.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function createTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      await ticketsApi.create({
        title: String(form.get('title')),
        description: String(form.get('description')),
        priority: String(form.get('priority')) as Ticket['priority'],
        category: String(form.get('category') || 'General'),
      })
      setShowForm(false)
      load()
    } catch {
      setError('Unable to create incident.')
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Incident management"
        title="Tickets"
        action={
          <button
            onClick={() => setShowForm(true)}
            className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Create incident
          </button>
        }
      />
      <div className="p-8">
        {showForm && (
          <form
            onSubmit={createTicket}
            className="mb-6 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="grid md:grid-cols-2 gap-4">
              <input
                name="title"
                required
                placeholder="Incident title"
                className="rounded-xl border border-slate-300 px-4 py-3"
              />
              <input
                name="category"
                placeholder="Category"
                className="rounded-xl border border-slate-300 px-4 py-3"
              />
              <textarea
                name="description"
                required
                placeholder="Describe symptoms, errors and affected services"
                className="md:col-span-2 min-h-28 rounded-xl border border-slate-300 px-4 py-3"
              />
              <select
                name="priority"
                className="rounded-xl border border-slate-300 px-4 py-3"
              >
                <option value="medium">Medium</option>
                <option value="low">Low</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
              <button className="rounded-xl bg-slate-950 px-4 py-3 font-semibold text-white">
                Submit incident
              </button>
            </div>
          </form>
        )}
        {loading && <div className="mb-5 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-800">Loading incidents and tenant data...</div>}
        {error && <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <div className="mb-5 flex items-center gap-3">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search incidents"
            className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-500"
          />
          <button
            onClick={() => setViewMode('table')}
            className={`rounded-xl px-4 py-2.5 text-sm ${
              viewMode === 'table'
                ? 'bg-slate-950 text-white'
                : 'border border-slate-300 bg-white'
            }`}
          >
            Table
          </button>
          <button
            onClick={() => setViewMode('kanban')}
            className={`rounded-xl px-4 py-2.5 text-sm ${
              viewMode === 'kanban'
                ? 'bg-slate-950 text-white'
                : 'border border-slate-300 bg-white'
            }`}
          >
            Kanban
          </button>
        </div>
        {loading ? (
          <div>Loading...</div>
        ) : tickets.length === 0 ? (
          <EmptyState
            title="No incidents yet"
            message="Create the first incident or wait for incoming requests."
          />
        ) : viewMode === 'table' ? (
          <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="grid grid-cols-[1fr_140px_100px] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <span>Incident</span>
              <span>Status</span>
              <span>Priority</span>
            </div>
            {tickets
              .filter((ticket) =>
                `${ticket.title} ${ticket.display_id}`
                  .toLowerCase()
                  .includes(query.toLowerCase())
              )
              .map((ticket) => (
                <Link
                  key={ticket.id}
                  to={`/tickets/${ticket.id}`}
                  className="grid grid-cols-[1fr_140px_100px] items-center border-t border-slate-100 px-5 py-4"
                >
                  <span>
                    <b className="text-cyan-700">{ticket.display_id}</b>
                    <span className="ml-3">{ticket.title}</span>
                  </span>
                  <StatusBadge status={ticket.status} />
                  <span className="text-sm capitalize">{ticket.priority}</span>
                </Link>
              ))}
          </section>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {(['new', 'open', 'in_progress', 'pending', 'resolved', 'closed'] as Ticket['status'][]).map(
              (status) => (
                <section
                  key={status}
                  className="min-h-80 rounded-2xl border border-slate-200 bg-slate-50 p-3"
                >
                  <h3 className="mb-3 text-sm font-semibold text-slate-700">
                    <StatusBadge status={status} />
                  </h3>
                  {tickets
                    .filter(
                      (ticket) =>
                        ticket.status === status &&
                        `${ticket.title} ${ticket.display_id}`
                          .toLowerCase()
                          .includes(query.toLowerCase())
                    )
                    .map((ticket) => (
                      <Link
                        key={ticket.id}
                        to={`/tickets/${ticket.id}`}
                        className="mb-3 block rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                      >
                        <div className="text-xs text-cyan-700">{ticket.display_id}</div>
                        <div className="mt-1 text-sm font-semibold text-slate-900">
                          {ticket.title}
                        </div>
                        <div className="mt-2 text-xs capitalize text-slate-500">
                          {ticket.priority}
                        </div>
                      </Link>
                    ))}
                </section>
              )
            )}
          </div>
        )}
      </div>
    </>
  )
}
