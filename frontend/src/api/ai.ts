import { apiClient } from './client';

export const aiApi = {
  classify: (ticketId?: string, description?: string) =>
    apiClient.post('/ai/classify/', { ticket_id: ticketId, description }).then((response) => response.data),
  analyze: (ticketId: string) => apiClient.post('/ai/analyze/', { ticket_id: ticketId }).then((response) => response.data),
  similar: (ticketId: string) => apiClient.get(`/ai/similar/${ticketId}/`).then((response) => response.data),
  reply: (ticketId: string, tone = 'professional') => apiClient.post('/ai/reply/', { ticket_id: ticketId, tone }).then((response) => response.data),
  routing: (ticketId: string) => apiClient.post('/ai/routing/', { ticket_id: ticketId }).then((response) => response.data),
  sentiment: (text: string) => apiClient.post('/ai/sentiment/', { text }).then((response) => response.data),
  conversational: (message: string, history?: Array<{ role: 'user' | 'assistant'; text: string }>) => apiClient.post('/ai/conversation/', { message, history }).then((response) => response.data),
  resolutionConfidence: (ticketId: string, resolution: string) => apiClient.post('/ai/resolution-confidence/', { ticket_id: ticketId, resolution }).then((response) => response.data),
  voice: (form: FormData) => apiClient.post('/ai/voice/', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then((response) => response.data),
}
