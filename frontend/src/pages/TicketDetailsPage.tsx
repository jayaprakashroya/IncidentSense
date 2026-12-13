import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { apiClient } from '../api/client'
import { ticketsApi } from '../api/tickets'
import { AIAgentPanel } from '../components/AIAgentPanel'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import type { Ticket } from '../types/models'

interface TimelineItem { id: string; type: string; author: string; body: string; is_internal: boolean; created_at: string }
interface HistoryItem { id: string; actor: string; action: string; previous_value: Record<string, unknown>; new_value: Record<string, unknown>; created_at: string }

export function TicketDetailsPage() {
  const { id = '' } = useParams()
  const [ticket, setTicket] = useState<(Ticket & { assigned_agent_name?: string; assigned_team_name?: string }) | null>(null)
  const [comments, setComments] = useState<TimelineItem[]>([])
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [users, setUsers] = useState<Array<{ id: string; name: string; role: string }>>([])
  const [attachments, setAttachments] = useState<Array<{ id: string; file_name: string; size: number; created_at: string }>>([])
  const [comment, setComment] = useState('')
  const [isInternal, setIsInternal] = useState(false)
  const [message, setMessage] = useState('')
  const [now, setNow] = useState(Date.now())

  async function reload() {
    try {
      const [detail, timeline, attachmentList] = await Promise.all([
        ticketsApi.get(id),
        ticketsApi.timeline(id),
        apiClient.get(`/tickets/${id}/attachments/`).then((response) => response.data),
      ])
      setTicket(detail)
      setComments(timeline.comments)
      setHistory(timeline.history)
      setAttachments(attachmentList)
    } catch (error: any) {
      setMessage(error?.response?.data?.detail || 'Unable to load incident.')
    }
  }

  useEffect(() => {
    reload()
    apiClient.get('/users/').then((response) => setUsers(response.data)).catch(() => setUsers([]))
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [id])

  async function addComment(event: FormEvent) {
    event.preventDefault()
    try {
      await ticketsApi.addComment(id, comment, isInternal)
      setComment('')
      setMessage(isInternal ? 'Internal note added.' : 'Public reply added.')
      await reload()
    } catch (error: any) {
      setMessage(error?.response?.data?.detail || 'Unable to add comment.')
    }
  }

  async function updateField(field: 'status' | 'priority' | 'assigned_agent', value: string) {
    try {
      await ticketsApi.update(id, field === 'assigned_agent' ? { assigned_agent: value || null } : { [field]: value })
      setMessage('Incident updated.')
      await reload()
    } catch (error: any) {
      setMessage(error?.response?.data?.detail || 'Update was not allowed.')
    }
  }

  async function uploadAttachment(event: FormEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    if (!file) return
    const form = new FormData()
    form.append('file', file)
    try {
      await apiClient.post(`/tickets/${id}/upload_attachment/`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
      setMessage('Attachment uploaded.')
      await reload()
      event.currentTarget.value = ''
    } catch (error: any) {
      setMessage(error?.response?.data?.detail || 'Attachment upload failed.')
    }
  }

  const slaSeconds = ticket?.sla_deadline ? Math.floor((new Date(ticket.sla_deadline).getTime() - now) / 1000) : null
  const slaText = slaSeconds === null ? 'No SLA deadline' : slaSeconds <= 0 ? `Breached by ${Math.ceil(Math.abs(slaSeconds) / 60)} min` : `${Math.floor(slaSeconds / 3600)}h ${Math.floor((slaSeconds % 3600) / 60)}m remaining`

  return (
    <>
      <PageHeader eyebrow="Ticket detail" title={ticket?.display_id || 'Incident'} />
      <div className="grid gap-6 p-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        <main className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">{ticket?.title || 'Loading incident...'}</h2>
                <p className="mt-2 text-sm text-slate-500">{ticket?.category || 'Uncategorized'} · {ticket?.requester_name || 'Requester'}</p>
              </div>
              {ticket && <StatusBadge status={ticket.status} />}
            </div>
            <p className="mt-5 whitespace-pre-wrap leading-7 text-slate-600">{ticket?.description}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <label className="text-sm text-slate-600">Status<select value={ticket?.status || 'new'} onChange={(event) => updateField('status', event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900"><option value="new">New</option><option value="open">Open</option><option value="in_progress">In Progress</option><option value="pending">Pending</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></label>
              <label className="text-sm text-slate-600">Priority<select value={ticket?.priority || 'medium'} onChange={(event) => updateField('priority', event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label>
              <label className="text-sm text-slate-600">Assignee<select value={(ticket as any)?.assigned_agent || ''} onChange={(event) => updateField('assigned_agent', event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900"><option value="">Unassigned</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3"><div className="text-xs text-slate-500">SLA countdown</div><div className={`mt-2 font-semibold ${slaSeconds !== null && slaSeconds <= 0 ? 'text-rose-600' : 'text-slate-900'}`}>{slaText}</div></div>
            </div>

            {message && <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">{message}</div>}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-slate-900">Conversation timeline</h3>
            <div className="mt-5 space-y-3">
              {comments.length === 0 ? <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">No public replies or internal notes yet.</p> : comments.map((item) => (
                <div key={item.id} className={`rounded-xl border p-4 ${item.is_internal ? 'border-amber-200 bg-amber-50' : 'border-slate-200 bg-slate-50'}`}>
                  <div className="flex items-center justify-between gap-3"><div className="font-semibold text-slate-800">{item.author}</div><span className="text-xs text-slate-500">{item.is_internal ? 'Internal note' : 'Public reply'} · {new Date(item.created_at).toLocaleString()}</span></div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.body}</p>
                </div>
              ))}
            </div>

            <form onSubmit={addComment} className="mt-5">
              <textarea value={comment} onChange={(event) => setComment(event.target.value)} required placeholder={isInternal ? 'Write an internal agent note...' : 'Write a public reply to the requester...'} className="min-h-28 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900" />
              <div className="mt-3 flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={isInternal} onChange={(event) => setIsInternal(event.target.checked)} /> Internal note</label>
                <button className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white">{isInternal ? 'Add internal note' : 'Add public reply'}</button>
              </div>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between"><h3 className="font-semibold text-slate-900">Attachments</h3><label className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm">Upload file<input type="file" className="hidden" onChange={uploadAttachment} /></label></div>
            {attachments.length === 0 ? <p className="mt-4 text-sm text-slate-500">No screenshots or logs attached.</p> : <div className="mt-4 space-y-2">{attachments.map((file) => <div key={file.id} className="flex justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm"><span className="font-medium text-slate-700">{file.file_name}</span><span className="text-slate-500">{Math.ceil(file.size / 1024)} KB</span></div>)}</div>}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-slate-900">Activity log</h3>
            <div className="mt-4 space-y-3">{history.length === 0 ? <p className="text-sm text-slate-500">No activity recorded.</p> : history.map((item) => <div key={item.id} className="border-l-2 border-cyan-300 pl-4"><div className="text-sm font-medium text-slate-800">{item.actor} · {item.action.replace('_', ' ')}</div><div className="mt-1 text-xs text-slate-500">{new Date(item.created_at).toLocaleString()}</div></div>)}</div>
          </section>
        </main>
        <AIAgentPanel ticketId={id} />
      </div>
    </>
  )
}
