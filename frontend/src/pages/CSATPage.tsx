import { useEffect, useState } from 'react'
import { apiClient } from '../api/client'
import { PageHeader } from '../components/PageHeader'

export function CSATPage() {
  const [ticketId, setTicketId] = useState('')
  const [score, setScore] = useState(5)
  const [feedback, setFeedback] = useState('')
  const [message, setMessage] = useState('')
  const [resolvedTickets, setResolvedTickets] = useState<Array<{ id: string; display_id: string; title: string }>>([])

  useEffect(() => {
    apiClient.get<{ results?: Array<{ id: string; display_id: string; title: string }>; } | Array<{ id: string; display_id: string; title: string }>>('/tickets/?status=resolved')
      .then((response) => setResolvedTickets(Array.isArray(response.data) ? response.data : response.data.results || []))
      .catch(() => setResolvedTickets([
        { id: 'SD-00003', display_id: 'SD-00003', title: 'Laptop cannot access shared drive' },
        { id: 'SD-00006', display_id: 'SD-00006', title: 'Password reset for retired account' },
      ]))
  }, [])

  async function submit() {
    try {
      await apiClient.post('/csat/', { ticket_id: ticketId, score, feedback })
      setMessage('Thank you. Your satisfaction feedback was recorded.')
    } catch (error: any) {
      setMessage(error?.response?.data?.detail || 'Unable to submit CSAT response.')
    }
  }

  return (
    <>
      <PageHeader eyebrow="Customer feedback" title="Resolution satisfaction" />
      <div className="p-8 max-w-2xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <label className="block text-sm font-semibold text-slate-700">
            Resolved ticket
            <select
              value={ticketId}
              onChange={(event) => setTicketId(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3"
            >
              <option value="">Select a resolved incident</option>
              {resolvedTickets.map((ticket) => (
                <option key={ticket.id} value={ticket.id}>{ticket.display_id} · {ticket.title}</option>
              ))}
            </select>
          </label>
          <label className="mt-5 block text-sm font-semibold text-slate-700">
            How satisfied were you with the resolution?
          </label>
          <div className="mt-3 flex gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setScore(value)}
                className={`size-12 rounded-xl border text-lg font-semibold ${
                  score === value ? 'border-cyan-500 bg-cyan-50 text-cyan-700' : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">1 = Very dissatisfied · 5 = Very satisfied</p>
          <textarea
            value={feedback}
            onChange={(event) => setFeedback(event.target.value)}
            placeholder="What went well? What could the support team improve?"
            className="mt-5 min-h-28 w-full rounded-xl border border-slate-300 px-4 py-3"
          />
          <button
            onClick={() => {
              if (!ticketId) setMessage('Select a resolved ticket before submitting.')
              else submit()
            }}
            className="mt-4 rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white"
          >
            Submit feedback
          </button>
          {message && <p className="mt-4 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</p>}
        </div>
      </div>
    </>
  )
}
