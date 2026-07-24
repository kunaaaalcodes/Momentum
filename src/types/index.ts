export interface Project {
  id: string
  name: string
  path: string
  createdAt: string
  updatedAt: string
}

export interface Session {
  id: string
  projectId: string
  startTime: string
  endTime: string | null
  activeSeconds: number
  isActive: boolean
  isFocus: boolean
}

export interface FileActivity {
  id: string
  sessionId: string
  filePath: string
  language: string | null
  timeSpentSeconds: number
  openCount: number
  lastEditedAt: string | null
}

export interface ActivityEvent {
  id: string
  sessionId: string
  type: ActivityEventType
  timestamp: string
  metadata: string | null
}

export type ActivityEventType = 'active' | 'idle' | 'resume' | 'file_open' | 'file_save' | 'file_edit' | 'focus_start' | 'focus_end'

export interface FocusSession {
  id: string
  sessionId: string
  startTime: string
  endTime: string | null
  durationSeconds: number
}

export interface DailyStats {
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
  dailyStats: DailyStats[]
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

export interface ExportData {
  generatedAt: string
  version: string
  summary: {
    totalCodingTime: string
    totalCodingSeconds: number
    sessionCount: number
    projectCount: number
    languageCount: number
  }
  dailyStats: DailyStats[]
  projects: ProjectStats[]
  sessions: Session[]
  languages: LanguageStats[]
  git: GitData
}

export interface DashboardMessage {
  type: string
  payload?: unknown
}