import type { PaginatedResponse } from '../types/api'
import type { Ticket } from '../types/models'
import { apiClient } from './client'

export const ticketsApi = {
  list: async (): Promise<Ticket[]> => {
    const response = await apiClient.get<PaginatedResponse<Ticket> | Ticket[]>('/tickets/?ordering=-created_at')
    return Array.isArray(response.data) ? response.data : response.data.results
  },
  get: (id: string) => apiClient.get<Ticket>(`/tickets/${id}/`).then((response) => response.data),
  create: (payload: Partial<Ticket>) => apiClient.post<Ticket>('/tickets/', payload).then((response) => response.data),
  update: (id: string, payload: Partial<Ticket>) => apiClient.patch<Ticket>(`/tickets/${id}/`, payload).then((response) => response.data),
  addComment: (id: string, body: string, isInternal = false) =>
    apiClient.post(`/tickets/${id}/comments/`, { body, is_internal: isInternal }),
  bulk: (ticketIds: string[], action: 'close' | 'resolve' | 'reopen') =>
    apiClient.post('/tickets/bulk/', { ticket_ids: ticketIds, action }),
  timeline: (id: string) => apiClient.get<{ comments: any[]; history: any[] }>(`/tickets/${id}/timeline/`).then((response) => response.data),
  duplicateCheck: (title: string, description: string) =>
    apiClient.post('/tickets/duplicates/', { title, description }).then((response) => response.data),
}
