import { useState } from 'react'
import { aiApi } from '../api/ai'
import { getAPIError } from '../utils/validation'

export function AIAgentPanel({ ticketId }: { ticketId: string }) {
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState<string | null>(null)
  const [tone, setTone] = useState('professional')

  async function run(action: 'classification' | 'rca' | 'similar' | 'reply') {
    setError(null)
    setLoading(action)
    try {
      if (action === 'classification') setResult({ classification: await aiApi.classify(ticketId) })
      if (action === 'rca') setResult({ rca: await aiApi.analyze(ticketId) })
      if (action === 'similar') setResult({ similar: await aiApi.similar(ticketId) })
      if (action === 'reply') setResult({ reply: await aiApi.reply(ticketId, tone) })
    } catch (requestError) {
      setError(getAPIError(requestError, 'AI assistance is unavailable.'))
    } finally {
      setLoading(null)
    }
  }

  return (
    <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 xl:sticky xl:top-24">
      <div className="flex items-center justify-between"><h3 className="font-semibold text-slate-900">AI Agent Assist</h3><span className="rounded-full bg-cyan-50 px-2 py-1 text-xs font-semibold text-cyan-700">Advisory</span></div>

      <div className="mt-4 grid gap-2">
        <button disabled={loading !== null} onClick={() => run('classification')} className="rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-left text-sm font-semibold text-cyan-800 disabled:opacity-50">{loading === 'classification' ? 'Analyzing...' : 'Analyze incident'}</button>
        <button disabled={loading !== null} onClick={() => run('rca')} className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-left text-sm font-semibold text-violet-800 disabled:opacity-50">{loading === 'rca' ? 'Building RCA...' : 'Generate RCA'}</button>
        <button disabled={loading !== null} onClick={() => run('similar')} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm font-semibold text-slate-700 disabled:opacity-50">{loading === 'similar' ? 'Searching...' : 'Find similar incidents'}</button>

        <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
          <label className="text-xs font-semibold text-emerald-800">Reply tone
            <select value={tone} onChange={(event) => setTone(event.target.value)} className="mt-2 w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm text-slate-900"><option value="professional">Professional</option><option value="empathetic">Empathetic</option><option value="technical">Technical</option></select>
          </label>
          <button disabled={loading !== null} onClick={() => run('reply')} className="mt-3 w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{loading === 'reply' ? 'Drafting...' : 'Draft reply'}</button>
        </div>
      </div>

      {error && <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-3 text-sm text-rose-700">{error}</div>}

      {result?.classification && <div className="mt-4 rounded-xl border border-cyan-200 bg-cyan-50 p-4"><div className="text-xs font-semibold uppercase text-cyan-700">Classification</div><div className="mt-2 space-y-1 text-sm text-slate-700"><div><b>Category:</b> {String(result.classification.category || '—')}</div><div><b>Priority:</b> {String(result.classification.priority || '—')}</div><div><b>Confidence:</b> {String(result.classification.confidence_label || 'Medium')}</div></div></div>}

      {result?.rca && <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-4"><div className="text-xs font-semibold uppercase text-violet-700">Root cause analysis</div><pre className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-700">{JSON.stringify(result.rca, null, 2)}</pre></div>}

      {result?.similar && <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="text-xs font-semibold uppercase text-slate-600">Similar incidents</div>{Array.isArray(result.similar) && result.similar.length ? result.similar.slice(0, 5).map((item: any) => <div key={item.id} className="mt-2 text-xs text-slate-700"><b>{item.display_id}</b> · {item.title}</div>) : <p className="mt-2 text-xs text-slate-500">No strong matches found.</p>}</div>}

      {result?.reply && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><div className="text-xs font-semibold uppercase text-emerald-700">Draft reply</div><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-800">{typeof result.reply === 'string' ? result.reply : result.reply.draft_reply || JSON.stringify(result.reply)}</p><div className="mt-3 flex gap-2"><button className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs text-emerald-800">Accept</button><button className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700">Edit</button><button className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700">Reject</button></div></div>}
    </aside>
  )
}
