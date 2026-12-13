export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface APIError {
  detail?: string
  error?: string
  processing_status?: string
}

export interface LoginResponse {
  access: string
  refresh: string
}
