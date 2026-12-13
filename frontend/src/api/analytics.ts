import type { AnalyticsOverview, IncidentCluster, Notification } from '../types/models'
import { apiClient } from './client'

export const analyticsApi = {
  overview: () => apiClient.get<AnalyticsOverview>('/analytics/overview/').then((response) => response.data),
  clusters: () => apiClient.get<IncidentCluster[]>('/incidents/clusters/').then((response) => response.data),
  detectClusters: (category: string) => apiClient.post('/incidents/clusters/', { category }).then((response) => response.data),
  notifications: () => apiClient.get<Notification[]>('/notifications/').then((response) => response.data),
  markNotificationsRead: () => apiClient.post('/notifications/'),
}
