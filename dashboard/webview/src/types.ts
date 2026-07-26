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

export interface SessionHistoryItem {
  id: string
  projectName: string
  startTime: string
  endTime: string | null
  activeSeconds: number
  isFocus: boolean
  language: string | null
  filesEdited: number
  commitCount: number
  flowScore: number
  aiSummary: string | null
}

export interface GitDetailData {
  repository: string | null
  branch: string | null
  commitCount: number
  lastCommitAt: string | null
  modifiedFiles: number
  untrackedFiles: number
  mergeConflicts: number
  remoteStatus: string | null
  latestCommitMessage: string | null
  repositoryHealth: string
  commitsToday: number
  filesChanged: number
  branchesCreated: number
  gitUser: string | null
}

export interface LiveSessionInfo {
  sessionTimer: number
  flowScore: number
  focusLevel: string
  currentFile: string | null
  currentFolder: string | null
  activeWorkspace: string | null
  currentProject: string | null
  activeLanguage: string | null
  linesWritten: number
  linesDeleted: number
  keystrokes: number
  filesEdited: number
  activeEditor: string | null
  interruptions: number
  currentGoal: string
  estimatedFinishTime: string | null
  isTracking: boolean
  isIdle: boolean
  idleMinutes: number
}

export interface WorkspaceInfo {
  projectName: string | null
  currentBranch: string | null
  repositoryStatus: string
  modifiedFiles: number
  untrackedFiles: number
  mergeConflicts: number
  remoteStatus: string | null
  currentWorkspaceFolder: string | null
  vsCodeWorkspace: string | null
  currentEnvironment: string
  runningPort: number | null
  packageManager: string | null
  nodeVersion: string | null
  framework: string | null
  database: string | null
  operatingSystem: string
  gitUser: string | null
  workspaceSize: string | null
}

export interface ShippingActivity {
  commitsToday: number
  filesChanged: number
  pullRequests: number
  issuesClosed: number
  branchesCreated: number
  codeReviews: number
  deployments: number
  latestCommitMessage: string | null
  repositoryHealth: string
  contributionGraph: number[]
}

export interface FocusMetrics {
  deepWorkMinutes: number
  distractions: number
  idleTime: number
  contextSwitching: number
  flowState: string
  breaks: number
  longestSession: number
  averageSession: number
  currentStreak: number
  focusScore: number
}

export interface AiCoachInsight {
  message: string
  type: 'productivity' | 'focus' | 'break' | 'streak' | 'comparison' | 'milestone'
  timestamp: string
}

export interface ProjectHealth {
  openIssues: number
  todoCount: number
  fixmeCount: number
  buildStatus: string
  testsPassing: string
  coverage: number | null
  lintStatus: string
  lastDeployment: string | null
  ciStatus: string
}

export interface TerminalInfo {
  runningProcesses: number
  runningServers: number
  ports: number[]
  lastExecutedCommand: string | null
  dockerContainers: number
}

export interface DebugInfo {
  breakpoints: number
  activeDebugSession: boolean
  errors: number
  warnings: number
  exceptions: number
}

export interface PerformanceInfo {
  cpuUsage: number
  ramUsage: number
  workspaceMemory: string | null
  vsCodePerformance: string
  extensionPerformance: string
}

export interface ConnectedTool {
  name: string
  connected: boolean
  icon: string
}

export interface PersonalRecord {
  title: string
  value: string
  date: string | null
  icon: string
}

export interface TechStack {
  technologies: string[]
}

export interface Milestone {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
  unlockedAt: string | null
  color: string
}

export interface DashboardData {
  todayStats: TodayStats
  weeklyStats: WeeklyStats
  projectStats: ProjectStats[]
  languageStats: LanguageStats[]
  focusStats: FocusStats
  gitData: GitDetailData
  sessionHistory: SessionHistoryItem[]
  averageSessionSeconds: number
  longestSessionSeconds: number
  isTracking: boolean
  logoUri: string
  liveSession: LiveSessionInfo
  workspaceInfo: WorkspaceInfo
  shippingActivity: ShippingActivity
  focusMetrics: FocusMetrics
  aiCoach: AiCoachInsight[]
  projectHealth: ProjectHealth
  terminalInfo: TerminalInfo
  debugInfo: DebugInfo
  performanceInfo: PerformanceInfo
  connectedTools: ConnectedTool[]
  personalRecords: PersonalRecord[]
  techStack: TechStack
  milestones: Milestone[]
  weeklyProgress: number[]
  streakDays: number
  greeting: string
}

export type Page = 'overview' | 'settings'
