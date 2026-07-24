import { create } from 'zustand'
import { DashboardData, Page } from '../types'

interface AppState {
  data: DashboardData | null
  currentPage: Page
  loading: boolean
  logoUri: string
  setData: (data: DashboardData) => void
  setPage: (page: Page) => void
  setLoading: (loading: boolean) => void
  setLogoUri: (uri: string) => void
}

const defaultData: DashboardData = {
  todayStats: {
    date: '',
    totalActiveSeconds: 0,
    projectBreakdown: {},
    languageBreakdown: {},
    sessionCount: 0,
    focusSeconds: 0,
  },
  weeklyStats: {
    weekStart: '',
    weekEnd: '',
    dailyStats: [],
    totalActiveSeconds: 0,
    averageDailySeconds: 0,
    mostActiveDay: null,
    projectBreakdown: {},
    languageBreakdown: {},
  },
  projectStats: [],
  languageStats: [],
  focusStats: {
    totalFocusSeconds: 0,
    focusSessionCount: 0,
    averageFocusSeconds: 0,
    longestFocusSeconds: 0,
  },
  gitData: {
    repository: null,
    branch: null,
    commitCount: 0,
    lastCommitAt: null,
  },
  sessionHistory: [],
  averageSessionSeconds: 0,
  longestSessionSeconds: 0,
  isTracking: false,
}

export const useStore = create<AppState>((set) => ({
  data: null,
  currentPage: 'overview',
  loading: true,
  logoUri: '',
  setData: (data) => set({ data, loading: false }),
  setPage: (currentPage) => set({ currentPage }),
  setLoading: (loading) => set({ loading }),
  setLogoUri: (logoUri) => set({ logoUri }),
}))