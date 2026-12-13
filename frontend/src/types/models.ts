export interface Organization {
  id: string
  name: string
  slug?: string
  role: string
}

export interface Ticket {
  id: string
  display_id: string
  title: string
  description: string
  category: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  severity: string
  status: 'new' | 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed'
  requester_name?: string
  assigned_agent?: string | null
  assigned_agent_name?: string
  assigned_team?: string | null
  assigned_team_name?: string
  sla_deadline?: string | null
  created_at: string
  updated_at: string
}

export interface KnowledgeDocument {
  id: string
  title: string
  description: string
  category: string
  source_name: string
  processing_status: 'pending' | 'queued' | 'processing' | 'completed' | 'failed'
  published: boolean
  created_at: string
}

export interface KnowledgeArticle {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  is_published: boolean
  is_ai_draft: boolean
  version: number
}

export interface AIRecommendation {
  id: string
  recommendation_type: 'classification' | 'rca' | 'routing' | 'reply' | 'resolution_confidence' | 'sentiment'
  payload: Record<string, unknown>
  evidence: Array<Record<string, unknown>>
  confidence_label?: string
  status: 'pending' | 'accepted' | 'edited' | 'rejected'
}

export interface Notification {
  id: string
  event_type: string
  title: string
  body: string
  payload: Record<string, unknown>
  is_read: boolean
  created_at: string
}

export interface IncidentCluster {
  id: string
  title: string
  category: string
  ticket_count: number
  risk_level: 'low' | 'medium' | 'high'
  status: 'active' | 'resolved' | 'monitoring'
  affected_services: string[]
}

export interface AnalyticsOverview {
  role: string
  total_incidents: number
  open_incidents: number
  resolved_incidents: number
  high_priority_incidents: number
  average_resolution_seconds: number
  average_first_response_seconds: number
  published_articles: number
  total_organizations?: number
  active_users?: number
}
