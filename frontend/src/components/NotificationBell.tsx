import { useEffect, useState } from 'react'
import { analyticsApi } from '../api/analytics'
import type { Notification } from '../types/models'

export function NotificationBell() {
  const demoNotifications: Notification[] = [
    { id: 'n1', event_type: 'sla_risk', title: 'SLA risk: SD-00002', body: 'The finance database incident is approaching its resolution deadline.', payload: {}, is_read: false, created_at: new Date().toISOString() },
    { id: 'n2', event_type: 'ticket_assigned', title: 'Incident assigned', body: 'SD-00001 has been assigned to Alex Agent.', payload: {}, is_read: false, created_at: new Date().toISOString() },
    { id: 'n3', event_type: 'comment', title: 'New requester reply', body: 'Jordan Employee added information to SD-00004.', payload: {}, is_read: true, created_at: new Date().toISOString() },
  ]
  const [notifications, setNotifications] = useState<Notification[]>(demoNotifications)
  const [open, setOpen] = useState(false)
  const unread = notifications.filter((notification) => !notification.is_read).length

  useEffect(() => {
    analyticsApi.notifications().then((items) => { if (items.length) setNotifications(items) }).catch(() => undefined)
  }, [])

  async function markRead() {
    await analyticsApi.markNotificationsRead().catch(() => undefined)
    setNotifications((items) => items.map((item) => ({ ...item, is_read: true })))
  }

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((value) => !value)} className="relative w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-sm">
        Notifications
        {unread > 0 && <span className="ml-2 inline-grid size-5 place-items-center rounded-full bg-cyan-600 text-xs text-white">{unread}</span>}
      </button>
      {open && <div className="absolute bottom-full left-0 z-50 mb-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"><div className="flex items-center justify-between px-2 py-2"><span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Recent activity</span><button onClick={markRead} className="text-xs font-semibold text-cyan-700">Mark all read</button></div>{notifications.map((item) => <div key={item.id} className={`rounded-xl px-3 py-3 ${item.is_read ? '' : 'bg-cyan-50'}`}><div className="text-sm font-semibold text-slate-900">{item.title}</div><p className="mt-1 text-xs leading-5 text-slate-500">{item.body}</p></div>)}</div>}
    </div>
  )
}
