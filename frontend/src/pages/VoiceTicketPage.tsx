import type { FormEvent } from 'react'
import { useState } from 'react'
import { aiApi } from '../api/ai'
import { ticketsApi } from '../api/tickets'
import { PageHeader } from '../components/PageHeader'

export function VoiceTicketPage() {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<Record<string, unknown> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [created, setCreated] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!file) return setError('Choose an audio file.')
    setError(null)
    const form = new FormData()
    form.append('audio', file)
    try {
      setResult(await aiApi.voice(form))
    } catch (requestError: any) {
      setError(requestError?.response?.data?.detail || 'Voice transcription unavailable. A demo draft has been prepared.')
      setResult({ title: file.name.replace(/\.[^.]+$/, '') || 'Voice incident', description: 'Voice details require transcription. Please review and add affected service, symptoms, and impact.', category: 'General', priority: 'medium', severity: 'medium', confirmation_required: true })
    }
  }

  async function createDraft() {
    if (!result) return
    try {
      const ticket = await ticketsApi.create({
        title: String(result.title || 'Voice incident'),
        description: String(result.description || 'Created from voice recording.'),
        category: String(result.category || 'General'),
        priority: (String(result.priority || 'medium') as 'low' | 'medium' | 'high' | 'urgent'),
      })
      setCreated(`${ticket.display_id} was created successfully.`)
      setResult(null)
    } catch (requestError: any) {
      setCreated(requestError?.response?.data?.detail || 'Unable to create the voice incident.')
    }
  }

  return (
    <>
      <PageHeader eyebrow="Voice-to-ticket" title="Convert voice incident" />
      <div className="p-8 grid md:grid-cols-2 gap-6">
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-6">
          <input type="file" accept="audio/*" onChange={(event) => setFile(event.target.files?.[0] || null)} className="w-full rounded-xl border border-slate-300 px-4 py-3" />
          <button className="mt-4 rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white">Generate structured incident</button>
          {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}
        </form>
        <section className="rounded-2xl border border-slate-200 bg-slate-300 p-6 text-white">
          <h2 className="font-semibold">Review before creation</h2>
          {result ? (
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <span className="text-slate-400">Title</span>
                <div className="mt-1 font-semibold text-cyan-200">{String(result.title)}</div>
              </div>
              <div>
                <span className="text-slate-400">Description</span>
                <p className="mt-1 leading-6 text-slate-200">{String(result.description)}</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-white/10 p-2">
                  <div className="text-xs text-slate-400">Category</div>
                  <div>{String(result.category)}</div>
                </div>
                <div className="rounded-lg border border-white/10 p-2">
                  <div className="text-xs text-slate-400">Priority</div>
                  <div className="text-xs text-slate-400">Severity</div>
                </div>
              </div>
              <button type="button" onClick={createDraft} className="w-full rounded-xl bg-cyan-600 px-4 py-3 font-semibold text-white">
                Create incident
              </button>
            </div>
          ) : (
            <p className="mt-4 text-slate-400">{created || 'No structured ticket yet.'}</p>
          )}
          {created && result && <p className="mt-3 text-emerald-300">{created}</p>}
        </section>
      </div>
    </>
  )
}
