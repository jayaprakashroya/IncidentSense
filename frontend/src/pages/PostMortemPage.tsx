import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { apiClient } from '../api/client'
import { PageHeader } from '../components/PageHeader'

export function PostMortemPage() {
  const [incidentId, setIncidentId] = useState('major-1')
  const [summary, setSummary] = useState('Finance reporting experienced intermittent database timeouts due to connection pool exhaustion during month-end processing.')
  const [impact, setImpact] = useState('Finance users experienced delayed reporting for approximately 47 minutes. No data loss was reported.')
  const [cause, setCause] = useState('Monthly reporting jobs exceeded the configured database connection pool capacity while a long-running query remained active.')
  const [actions, setActions] = useState('Increase connection pool monitoring; add query timeout alerts; schedule monthly report workloads outside peak hours.')
  const [message, setMessage] = useState('')
  const [incidents, setIncidents] = useState<Array<{ id: string; title: string }>>([
    { id: 'major-1', title: 'Finance reporting database outage' },
    { id: 'major-2', title: 'Regional VPN authentication degradation' },
  ])

  useEffect(() => {
    apiClient.get<Array<{ id: string; title: string }>>('/incidents/major/')
      .then((response) => { if (response.data.length) { setIncidents(response.data); setIncidentId(response.data[0].id) } })
      .catch(() => undefined)
  }, [])

  async function save(event: FormEvent) {
    event.preventDefault()
    try {
      await apiClient.patch('/incidents/major/', { incident_id: incidentId, post_mortem: { incident_summary: summary, business_impact: impact, confirmed_cause: cause, preventive_actions: actions.split(';').map((item) => item.trim()).filter(Boolean), timeline: ['Detected by monitoring', 'Investigation started', 'Pool limits adjusted', 'Service recovered'], lessons_learned: ['Monitoring should correlate pool saturation with scheduled reporting jobs.'] } })
      setMessage('Post-mortem draft saved. Human approval is still required.')
    } catch (error: any) {
      setMessage(error?.response?.data?.detail || 'Post-mortem could not be saved to the demo incident. Review the draft locally.')
    }
  }

  return (
    <>
      <PageHeader eyebrow="Incident governance" title="Post-mortem report" />
      <form onSubmit={save} className="p-8 max-w-5xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <label className="block text-sm font-semibold text-slate-700">
            Major incident
            <select value={incidentId} onChange={(event) => setIncidentId(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3">
              {incidents.map((incident) => (
                <option key={incident.id} value={incident.id}>{incident.title}</option>
              ))}
            </select>
          </label>
          <div className="mt-5 grid gap-5">
            <label className="text-sm font-semibold text-slate-700">
              Incident summary
              <textarea value={summary} onChange={(event) => setSummary(event.target.value)} className="mt-2 min-h-24 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" />
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Business impact
              <textarea value={impact} onChange={(event) => setImpact(event.target.value)} className="mt-2 min-h-24 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" />
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Confirmed root cause
              <textarea value={cause} onChange={(event) => setCause(event.target.value)} className="mt-2 min-h-24 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" />
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Preventive actions
              <textarea value={actions} onChange={(event) => setActions(event.target.value)} className="mt-2 min-h-24 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" />
            </label>
          </div>
          <button className="mt-6 rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white">Save draft for review</button>
          {message && <p className="mt-4 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</p>}
        </div>
      </form>
    </>
  )
}
