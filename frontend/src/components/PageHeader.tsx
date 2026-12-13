import type { ReactNode } from 'react'

interface PageHeaderProps {
  eyebrow: string
  title: string
  action?: ReactNode
}

export function PageHeader({ eyebrow, title, action }: PageHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white px-8 py-6 flex items-center justify-between text-slate-950">
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-cyan-700">{eyebrow}</div>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">{title}</h1>
      </div>
      {action}
    </header>
  )
}
