import { statusLabel } from '../utils/format'

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    new: 'bg-sky-50 text-sky-700',
    open: 'bg-cyan-50 text-cyan-700',
    in_progress: 'bg-amber-50 text-amber-700',
    pending: 'bg-violet-50 text-violet-700',
    resolved: 'bg-emerald-50 text-emerald-700',
    closed: 'bg-slate-100 text-slate-600',
  }
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] || 'bg-slate-100 text-slate-600'}`}>{statusLabel(status)}</span>
}
