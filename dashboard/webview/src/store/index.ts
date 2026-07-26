import { create } from 'zustand'
import type { DashboardData, Page } from '../types'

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

export const useStore = create<AppState>((set) => ({
  data: null,
  currentPage: 'overview',
  loading: true,
  logoUri: '',
  setData: (data) => set({ data: data as unknown as DashboardData, loading: false }),
  setPage: (currentPage) => set({ currentPage }),
  setLoading: (loading) => set({ loading }),
  setLogoUri: (logoUri) => set({ logoUri }),
}))
