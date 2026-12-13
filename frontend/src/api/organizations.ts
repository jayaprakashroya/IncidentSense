import type { Organization } from '../types/models'
import { apiClient } from './client'

export const organizationsApi = {
  list: () => apiClient.get<Organization[]>('/organizations/').then((response) => response.data),
  currentUser: () => apiClient.get('/users/me/').then((response) => response.data),
}
