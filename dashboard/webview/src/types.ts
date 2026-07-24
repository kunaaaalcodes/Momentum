export interface TodayStats {
  date: string
  totalActiveSeconds: number
  projectBreakdown: Record<string, number>
  languageBreakdown: Record<string, number>
  sessionCount: number
  focusSeconds: number
}

export interface WeeklyStats {
  weekStart: string
  weekEnd: string
  dailyStats: TodayStats[]
  totalActiveSeconds: number
  averageDailySeconds: number
  mostActiveDay: string | null
  projectBreakdown: Record<string, number>
  languageBreakdown: Record<string, number>
}

export interface ProjectStats {
  projectId: string
  projectName: string
  totalSeconds: number
  sessionCount: number
  languageBreakdown: Record<string, number>
  lastActive: string | null
}

export interface LanguageStats {
  language: string
  totalSeconds: number
  percentage: number
}

export interface FocusStats {
  totalFocusSeconds: number
  focusSessionCount: number
  averageFocusSeconds: number
  longestFocusSeconds: number
}

export interface GitData {
  repository: string | null
  branch: string | null
  commitCount: number
  lastCommitAt: string | null
}

export interface SessionHistory {
  id: string
  projectName: string
  startTime: string
  endTime: string | null
  activeSeconds: number
  isFocus: boolean
}

export interface DashboardData {
  todayStats: TodayStats
  weeklyStats: WeeklyStats
  projectStats: ProjectStats[]
  languageStats: LanguageStats[]
  focusStats: FocusStats
  gitData: GitData
  sessionHistory: SessionHistory[]
  averageSessionSeconds: number
  longestSessionSeconds: number
  isTracking: boolean
}

export type Page = 'overview' | 'projects' | 'languages' | 'sessions' | 'settings'