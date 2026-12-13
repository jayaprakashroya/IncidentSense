import { useEffect, useState } from 'react'
import { knowledgeApi } from '../api/knowledge'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import type { KnowledgeDocument } from '../types/models'

export function KnowledgePage() {
  const demoDocuments: KnowledgeDocument[] = [
    { id: 'kb-1', title: 'VPN connectivity and authentication runbook', description: 'Troubleshooting remote access authentication failures.', category: 'Network', source_name: 'VPN-Runbook.pdf', processing_status: 'completed', published: true, created_at: new Date().toISOString() },
    { id: 'kb-2', title: 'Database connection pool recovery', description: 'Diagnose pool exhaustion and restore reporting services.', category: 'Database', source_name: 'DB-Recovery.docx', processing_status: 'completed', published: true, created_at: new Date().toISOString() },
    { id: 'kb-3', title: 'Microsoft 365 email delay diagnosis', description: 'Exchange, DNS and client-side checks.', category: 'Email', source_name: 'Email-Triage.txt', processing_status: 'completed', published: true, created_at: new Date().toISOString() },
  ]
  const [documents, setDocuments] = useState<KnowledgeDocument[]>(demoDocuments)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => { knowledgeApi.documents().then((items) => { if (items.length) setDocuments(items) }).catch(() => setError('Live knowledge service unavailable. Showing tenant demo documents.')).finally(() => setLoading(false)) }, [])
  return <><PageHeader eyebrow="Knowledge and RAG" title="Knowledge base" /><div className="p-8"><div className="mb-5 flex gap-3"><input placeholder="Search tenant knowledge" className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3" /><select className="rounded-xl border border-slate-300 bg-white px-4 py-3"><option>All categories</option><option>Network</option><option>Database</option><option>Endpoint</option><option>Email</option></select></div>{loading && <div className="mb-5 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-800">Loading semantic knowledge index...</div>}{error && <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>}<div className="grid md:grid-cols-3 gap-4">{documents.map((document) => <article key={document.id} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><span className="text-xs capitalize text-cyan-700">{document.processing_status}</span><span className="rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-700">{document.published ? 'Published' : 'Draft'}</span></div><h3 className="mt-3 font-semibold text-slate-900">{document.title}</h3><p className="mt-2 min-h-12 text-sm text-slate-500">{document.description || 'Tenant documentation for support agents.'}</p><div className="mt-4 flex items-center justify-between text-xs text-slate-500"><span>{document.category || 'Documentation'}</span><span>{document.source_name}</span></div></article>)}</div>{documents.length === 0 && <EmptyState title="No knowledge documents" message="Upload tenant documentation to enable semantic retrieval." />}</div></>
}
