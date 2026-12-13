import type { KnowledgeArticle, KnowledgeDocument } from '../types/models'
import { apiClient } from './client'

export const knowledgeApi = {
  documents: () => apiClient.get<{ results?: KnowledgeDocument[] } | KnowledgeDocument[]>('/knowledge/documents/').then((response) => Array.isArray(response.data) ? response.data : response.data.results || []),
  uploadDocument: (form: FormData) => apiClient.post<KnowledgeDocument>('/knowledge/documents/upload/', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then((response) => response.data),
  search: (query: string) => apiClient.post('/knowledge/search/', { query }).then((response) => response.data),
  articles: () => apiClient.get<{ results?: KnowledgeArticle[] } | KnowledgeArticle[]>('/knowledge/articles/').then((response) => Array.isArray(response.data) ? response.data : response.data.results || []),
  createArticle: (payload: Partial<KnowledgeArticle>) => apiClient.post<KnowledgeArticle>('/knowledge/articles/', payload).then((response) => response.data),
  publishArticle: (id: string) => apiClient.post(`/knowledge/articles/${id}/publish/`),
}
