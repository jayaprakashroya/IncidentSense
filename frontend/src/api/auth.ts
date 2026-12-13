import type { LoginResponse } from '../types/api';
import { apiClient } from './client';

export const authApi = {
  login: (username: string, password: string) =>
    apiClient.post<LoginResponse>('/auth/login/', { username, password }).then((response) => response.data),
  register: (payload: { name: string; organization_name: string; email: string; password: string }) =>
    apiClient.post('/auth/register/', payload).then((response) => response.data),
  logout: (refresh: string) =>
    apiClient.post('/auth/logout/', { refresh }),
  requestPasswordReset: (email: string) =>
    apiClient.post('/auth/password-reset/request/', { email }),
  confirmPasswordReset: (token: string, password: string) =>
    apiClient.post('/auth/password-reset/confirm/', { token, password }),
}
