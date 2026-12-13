import { create } from 'zustand'

interface UIState {
  theme: 'light' | 'dark'
  sidebarOpen: boolean
  aiPanelOpen: boolean
  setTheme: (theme: 'light' | 'dark') => void
  toggleSidebar: () => void
  toggleAIPanel: () => void
}

export const useUIStore = create<UIState>((set) => ({
  theme: (localStorage.getItem('incident_sense_theme') as 'light' | 'dark') || 'light',
  sidebarOpen: true,
  aiPanelOpen: true,
  setTheme: (theme) => {
    localStorage.setItem('incident_sense_theme', theme)
    set({ theme })
  },
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleAIPanel: () => set((state) => ({ aiPanelOpen: !state.aiPanelOpen })),
}))
