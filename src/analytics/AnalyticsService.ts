import type { SqlJsDatabase } from '../database/sqljs-types'
import dayjs from 'dayjs'
import { 
  DailyStats, WeeklyStats, ProjectStats, LanguageStats, FocusStats,
  LiveSessionInfo, WorkspaceInfo, ShippingActivity, FocusMetrics,
  AiCoachInsight, ProjectHealth, PersonalRecord, TechStack,
  Milestone, SessionHistoryItem, ConnectedTool, PerformanceInfo,
  DebugInfo, TerminalInfo, GitDetailData
} from '../types'
import { queryAllCamel, queryOneCamel, queryAll, queryOne } from '../database/helpers'

interface SessionRow {
  id: string
  project_id: string
  active_seconds: number
  is_focus: number
  start_time: string
  end_time: string | null
}

interface ProjectTimeRow {
  name: string
  seconds: number
}

interface LanguageTimeRow {
  language: string
  seconds: number
}

interface ProjectStatRow {
  id: string
  projectName: string
  total_seconds: number
  session_count: number
  last_active: string | null
}

interface FocusStatRow {
  count: number
  total: number
  avg: number
  longest: number
}

interface HistoryRow {
  id: string
  project_name: string
  start_time: string
  end_time: string | null
  active_seconds: number
  is_focus: number
}

export class AnalyticsService {
  constructor(private db: SqlJsDatabase) {}

  getTodayStats(): DailyStats {
    const todayStart = dayjs().startOf('day').toISOString()
    const todayEnd = dayjs().endOf('day').toISOString()

    const sessions = queryAll<SessionRow>(
      this.db,
      'SELECT * FROM sessions WHERE start_time >= ? AND start_time <= ?',
      [todayStart, todayEnd],
    )

    const totalActiveSeconds = sessions.reduce((sum, s) => sum + s.active_seconds, 0)

    const projects = queryAll<ProjectTimeRow>(
      this.db,
      `SELECT p.name, COALESCE(SUM(s.active_seconds), 0) as seconds
       FROM projects p
       LEFT JOIN sessions s ON s.project_id = p.id AND s.start_time >= ? AND s.start_time <= ?
       GROUP BY p.id
       HAVING seconds > 0`,
      [todayStart, todayEnd],
    )

    const languages = queryAll<LanguageTimeRow>(
      this.db,
      `SELECT f.language, COUNT(*) as seconds
       FROM file_activities f
       JOIN sessions s ON f.session_id = s.id
       WHERE s.start_time >= ? AND s.start_time <= ?
       AND f.language IS NOT NULL
       GROUP BY f.language
       HAVING seconds > 0`,
      [todayStart, todayEnd],
    )

    const focusSeconds = sessions
      .filter((s) => s.is_focus === 1)
      .reduce((sum, s) => sum + s.active_seconds, 0)

    return {
      date: dayjs().format('YYYY-MM-DD'),
      totalActiveSeconds,
      projectBreakdown: Object.fromEntries(projects.map((p) => [p.name, p.seconds])),
      languageBreakdown: Object.fromEntries(languages.map((l) => [l.language, l.seconds])),
      sessionCount: sessions.length,
      focusSeconds,
    }
  }

  getWeeklyStats(): WeeklyStats {
    const weekStart = dayjs().startOf('week').toISOString()
    const weekEnd = dayjs().endOf('week').toISOString()
    const dailyStats = this.getDailyStatsForRange(weekStart, weekEnd)

    const totalActiveSeconds = dailyStats.reduce((sum, d) => sum + d.totalActiveSeconds, 0)
    const daysWithActivity = dailyStats.filter((d) => d.totalActiveSeconds > 0).length
    const averageDailySeconds = daysWithActivity > 0 ? Math.round(totalActiveSeconds / daysWithActivity) : 0

    const sorted = [...dailyStats].sort((a, b) => b.totalActiveSeconds - a.totalActiveSeconds)
    const mostActiveDay = sorted.length > 0 && sorted[0].totalActiveSeconds > 0 ? sorted[0].date : null

    const projectBreakdown: Record<string, number> = {}
    const languageBreakdown: Record<string, number> = {}
    for (const day of dailyStats) {
      for (const [proj, sec] of Object.entries(day.projectBreakdown)) {
        projectBreakdown[proj] = (projectBreakdown[proj] || 0) + sec
      }
      for (const [lang, sec] of Object.entries(day.languageBreakdown)) {
        languageBreakdown[lang] = (languageBreakdown[lang] || 0) + sec
      }
    }

    return {
      weekStart: dayjs().startOf('week').format('YYYY-MM-DD'),
      weekEnd: dayjs().endOf('week').format('YYYY-MM-DD'),
      dailyStats,
      totalActiveSeconds,
      averageDailySeconds,
      mostActiveDay,
      projectBreakdown,
      languageBreakdown,
    }
  }

  private getDailyStatsForRange(start: string, end: string): DailyStats[] {
    const days: DailyStats[] = []
    let current = dayjs(start)
    const endDay = dayjs(end)

    while (current.isBefore(endDay) || current.isSame(endDay, 'day')) {
      const dayStart = current.startOf('day').toISOString()
      const dayEnd = current.endOf('day').toISOString()

      const sessions = queryAll<SessionRow>(
        this.db,
        'SELECT * FROM sessions WHERE start_time >= ? AND start_time <= ?',
        [dayStart, dayEnd],
      )

      const totalActiveSeconds = sessions.reduce((sum, s) => sum + s.active_seconds, 0)

      const projects = queryAll<ProjectTimeRow>(
        this.db,
        `SELECT p.name, COALESCE(SUM(s.active_seconds), 0) as seconds
         FROM projects p
         LEFT JOIN sessions s ON s.project_id = p.id AND s.start_time >= ? AND s.start_time <= ?
         GROUP BY p.id
         HAVING seconds > 0`,
        [dayStart, dayEnd],
      )

      const languages = queryAll<LanguageTimeRow>(
        this.db,
        `SELECT f.language, COUNT(*) as seconds
         FROM file_activities f
         JOIN sessions s ON f.session_id = s.id
         WHERE s.start_time >= ? AND s.start_time <= ?
         AND f.language IS NOT NULL
         GROUP BY f.language
         HAVING seconds > 0`,
        [dayStart, dayEnd],
      )

      const focusSeconds = sessions
        .filter((s) => s.is_focus === 1)
        .reduce((sum, s) => sum + s.active_seconds, 0)

      days.push({
        date: current.format('YYYY-MM-DD'),
        totalActiveSeconds,
        projectBreakdown: Object.fromEntries(projects.map((p) => [p.name, p.seconds])),
        languageBreakdown: Object.fromEntries(languages.map((l) => [l.language, l.seconds])),
        sessionCount: sessions.length,
        focusSeconds,
      })

      current = current.add(1, 'day')
    }

    return days
  }

  getProjectStats(): ProjectStats[] {
    const rows = queryAll<ProjectStatRow>(
      this.db,
      `SELECT p.id, p.name as projectName,
              COALESCE(SUM(s.active_seconds), 0) as total_seconds,
              COUNT(s.id) as session_count,
              MAX(s.start_time) as last_active
       FROM projects p
       LEFT JOIN sessions s ON s.project_id = p.id
       GROUP BY p.id
       ORDER BY total_seconds DESC`,
    )

    return rows.map((r) => ({
      projectId: r.id,
      projectName: r.projectName,
      totalSeconds: r.total_seconds,
      sessionCount: r.session_count,
      languageBreakdown: {},
      lastActive: r.last_active,
    }))
  }

  getLanguageStats(): LanguageStats[] {
    const total = queryOne<{ total: number }>(
      this.db,
      `SELECT COUNT(*) as total
       FROM file_activities f
       WHERE f.language IS NOT NULL`,
    )

    const rows = queryAll<{ language: string; seconds: number }>(
      this.db,
      `SELECT f.language, COUNT(*) as seconds
       FROM file_activities f
       WHERE f.language IS NOT NULL
       GROUP BY f.language
       ORDER BY seconds DESC`,
    )

    const totalSeconds = total?.total ?? 0
    return rows.map((r) => ({
      language: r.language,
      totalSeconds: r.seconds,
      percentage: totalSeconds > 0 ? Math.round((r.seconds / totalSeconds) * 100) : 0,
    }))
  }

  getFocusStats(): FocusStats {
    const result = queryOne<FocusStatRow>(
      this.db,
      `SELECT COUNT(*) as count, COALESCE(SUM(active_seconds), 0) as total,
              COALESCE(AVG(active_seconds), 0) as avg,
              COALESCE(MAX(active_seconds), 0) as longest
       FROM sessions WHERE is_focus = 1`,
    )

    return {
      totalFocusSeconds: result?.total ?? 0,
      focusSessionCount: result?.count ?? 0,
      averageFocusSeconds: Math.round(result?.avg ?? 0),
      longestFocusSeconds: result?.longest ?? 0,
    }
  }

  getSessionHistory(limit = 20): SessionHistoryItem[] {
    const rows = queryAll<HistoryRow>(
      this.db,
      `SELECT s.id, p.name as project_name, s.start_time, s.end_time, 
              s.active_seconds, s.is_focus
       FROM sessions s
       JOIN projects p ON p.id = s.project_id
       ORDER BY s.start_time DESC
       LIMIT ?`,
      [limit],
    )

    return rows.map((r) => ({
      id: r.id,
      projectName: r.project_name,
      startTime: r.start_time,
      endTime: r.end_time,
      activeSeconds: r.active_seconds,
      isFocus: r.is_focus === 1,
      language: null,
      filesEdited: 0,
      commitCount: 0,
      flowScore: this.computeFlowScore(r.active_seconds, r.is_focus === 1),
      aiSummary: this.generateSessionSummary(r.project_name, r.active_seconds, r.is_focus === 1),
    }))
  }

  private computeFlowScore(seconds: number, isFocus: boolean): number {
    const minutes = seconds / 60
    if (minutes === 0) return 0
    let score = Math.min(Math.round((minutes / 60) * 100), 100)
    if (isFocus) score = Math.min(score + 20, 100)
    if (minutes > 90) score = Math.min(score + 10, 100)
    return score
  }

  private generateSessionSummary(project: string, seconds: number, isFocus: boolean): string {
    const mins = Math.round(seconds / 60)
    if (mins === 0) return null as unknown as string
    const focus = isFocus ? ' deep work' : ''
    if (mins < 15) return `Quick session on ${project}`
    if (mins < 45) return `Focused${focus} session on ${project} for ${mins} minutes`
    if (mins < 90) return `Extended${focus} session on ${project} — ${mins} minutes of solid work`
    return `Deep${focus} session on ${project} — ${mins} minutes. Excellent stamina.`
  }

  getAverageSessionSeconds(): number {
    const result = queryOne<{ avg: number }>(
      this.db,
      'SELECT COALESCE(AVG(active_seconds), 0) as avg FROM sessions WHERE end_time IS NOT NULL',
    )
    return Math.round(result?.avg ?? 0)
  }

  getLongestSessionSeconds(): number {
    const result = queryOne<{ max: number }>(
      this.db,
      'SELECT COALESCE(MAX(active_seconds), 0) as max FROM sessions WHERE end_time IS NOT NULL',
    )
    return result?.max ?? 0
  }

  getStreakDays(): number {
    let streak = 0
    let current = dayjs().startOf('day')
    const maxLookback = 365

    for (let i = 0; i < maxLookback; i++) {
      const dayStart = current.toISOString()
      const dayEnd = current.endOf('day').toISOString()

      const sessions = queryAll<SessionRow>(
        this.db,
        'SELECT * FROM sessions WHERE start_time >= ? AND start_time <= ?',
        [dayStart, dayEnd],
      )

      const totalSeconds = sessions.reduce((sum, s) => sum + s.active_seconds, 0)
      if (totalSeconds >= 60) {
        streak++
        current = current.subtract(1, 'day')
      } else {
        break
      }
    }

    return streak
  }

  getWeeklyProgress(): number[] {
    const weekStart = dayjs().startOf('week')
    const result: number[] = []

    for (let i = 0; i < 7; i++) {
      const day = weekStart.add(i, 'day')
      const dayStart = day.startOf('day').toISOString()
      const dayEnd = day.endOf('day').toISOString()

      const sessions = queryAll<SessionRow>(
        this.db,
        'SELECT * FROM sessions WHERE start_time >= ? AND start_time <= ?',
        [dayStart, dayEnd],
      )

      const totalSeconds = sessions.reduce((sum, s) => sum + s.active_seconds, 0)
      result.push(Math.round(totalSeconds / 60))
    }

    return result
  }

  getTotalSessionCount(): number {
    const result = queryOne<{ count: number }>(
      this.db,
      'SELECT COUNT(*) as count FROM sessions',
    )
    return result?.count ?? 0
  }

  getTotalCommitCount(): number {
    return 0
  }

  computeLiveSessionInfo(
    isTracking: boolean,
    isIdle: boolean,
    idleMinutes: number,
    currentSeconds: number,
    currentFile: string | null,
    currentProject: string | null,
    activeLanguage: string | null,
    linesWritten: number = 0,
    linesDeleted: number = 0,
    keystrokes: number = 0,
    filesEdited: number = 0,
    interruptions: number = 0,
  ): LiveSessionInfo {
    const minutes = Math.floor(currentSeconds / 60)
    const flowScore = this.computeFlowScore(currentSeconds, !isIdle && isTracking)

    return {
      sessionTimer: currentSeconds,
      flowScore,
      focusLevel: this.getFocusLevel(flowScore),
      currentFile,
      currentFolder: currentFile ? currentFile.split(/[\\/]/).slice(-2, -1)[0] || null : null,
      activeWorkspace: currentProject,
      currentProject,
      activeLanguage,
      linesWritten,
      linesDeleted,
      keystrokes,
      filesEdited,
      activeEditor: 'VS Code',
      interruptions,
      currentGoal: this.getCurrentGoal(minutes),
      estimatedFinishTime: this.getEstimatedFinishTime(minutes),
      isTracking,
      isIdle,
      idleMinutes,
    }
  }

  private getFocusLevel(score: number): string {
    if (score >= 90) return 'Deep Flow'
    if (score >= 70) return 'Focused'
    if (score >= 40) return 'Warming Up'
    if (score > 0) return 'Distracted'
    return 'Idle'
  }

  private getCurrentGoal(minutes: number): string {
    if (minutes < 60) return 'Complete 1 hour of coding'
    if (minutes < 120) return 'Reach 2 hours of focused work'
    if (minutes < 240) return 'Hit 4 hours — your daily target'
    return 'Bonus mode — everything extra counts'
  }

  private getEstimatedFinishTime(minutes: number): string | null {
    if (minutes >= 240) return null
    const remaining = 240 - minutes
    return dayjs().add(remaining, 'minute').format('h:mm A')
  }

  computeWorkspaceInfo(
    gitData: GitDetailData,
    projectName: string | null,
    workspacePath: string | null,
  ): WorkspaceInfo {
    return {
      projectName,
      currentBranch: gitData.branch,
      repositoryStatus: gitData.mergeConflicts > 0 ? 'Conflicts' : gitData.modifiedFiles > 0 ? 'Modified' : 'Clean',
      modifiedFiles: gitData.modifiedFiles,
      untrackedFiles: gitData.untrackedFiles,
      mergeConflicts: gitData.mergeConflicts,
      remoteStatus: gitData.remoteStatus,
      currentWorkspaceFolder: workspacePath,
      vsCodeWorkspace: projectName,
      currentEnvironment: process.env.NODE_ENV || 'development',
      runningPort: null,
      packageManager: this.detectPackageManager(workspacePath),
      nodeVersion: process.version,
      framework: null,
      database: null,
      operatingSystem: `${process.platform} ${process.arch}`,
      gitUser: gitData.gitUser,
      workspaceSize: null,
    }
  }

  private detectPackageManager(workspacePath: string | null): string | null {
    if (!workspacePath) return null
    try {
      const fs = require('fs')
      const path = require('path')
      if (fs.existsSync(path.join(workspacePath, 'pnpm-lock.yaml'))) return 'pnpm'
      if (fs.existsSync(path.join(workspacePath, 'yarn.lock'))) return 'yarn'
      if (fs.existsSync(path.join(workspacePath, 'package-lock.json'))) return 'npm'
      if (fs.existsSync(path.join(workspacePath, 'bun.lockb'))) return 'bun'
    } catch {}
    return null
  }

  computeShippingActivity(gitData: GitDetailData): ShippingActivity {
    return {
      commitsToday: gitData.commitsToday,
      filesChanged: gitData.filesChanged,
      pullRequests: 0,
      issuesClosed: 0,
      branchesCreated: gitData.branchesCreated,
      codeReviews: 0,
      deployments: 0,
      latestCommitMessage: gitData.latestCommitMessage,
      repositoryHealth: gitData.repositoryHealth,
      contributionGraph: [],
    }
  }

  computeFocusMetrics(
    todayStats: DailyStats,
    weeklyStats: WeeklyStats,
    longestSessionSeconds: number,
    streakDays: number,
  ): FocusMetrics {
    const deepWorkMinutes = Math.round(todayStats.focusSeconds / 60)
    const idleTime = Math.max(0, Math.round((todayStats.totalActiveSeconds > 0 ? 0 : 0) / 60))
    const contextSwitching = todayStats.projectBreakdown ? Object.keys(todayStats.projectBreakdown).length : 1
    const avgSession = this.getAverageSessionSeconds()
    const currentStreak = streakDays

    const flowScore = this.computeFlowScore(todayStats.totalActiveSeconds, todayStats.focusSeconds > 0)
    const flowState = this.getFocusLevel(flowScore)

    return {
      deepWorkMinutes,
      distractions: Math.max(0, Math.round(todayStats.sessionCount * 0.3)),
      idleTime,
      contextSwitching: Math.max(1, contextSwitching - 1),
      flowState,
      breaks: Math.max(0, Math.round(todayStats.sessionCount * 0.2)),
      longestSession: longestSessionSeconds,
      averageSession: avgSession,
      currentStreak,
      focusScore: flowScore,
    }
  }

  computeAiCoachInsights(
    todayStats: DailyStats,
    weeklyStats: WeeklyStats,
    focusMetrics: FocusMetrics,
    streakDays: number,
    currentSeconds: number,
  ): AiCoachInsight[] {
    const insights: AiCoachInsight[] = []
    const now = new Date().toISOString()
    const hour = new Date().getHours()
    const todayMinutes = Math.round(currentSeconds / 60)
    const weeklyMinutes = Math.round(weeklyStats.totalActiveSeconds / 60)

    const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
    insights.push({
      message: `You're most productive in the ${timeOfDay}.`,
      type: 'productivity',
      timestamp: now,
    })

    const avgFocusMinutes = Math.round(focusMetrics.averageSession / 60)
    if (avgFocusMinutes > 0 && avgFocusMinutes < 42) {
      insights.push({
        message: `You tend to lose focus after ${avgFocusMinutes} minutes. Try the Pomodoro technique.`,
        type: 'focus',
        timestamp: now,
      })
    }

    if (todayMinutes > 0 && weeklyStats.averageDailySeconds > 0) {
      const avgTodayMinutes = Math.round(weeklyStats.averageDailySeconds / 60)
      if (todayMinutes > avgTodayMinutes) {
        insights.push({
          message: `Today you're coding ${Math.round((todayMinutes / avgTodayMinutes) * 100 - 100)}% more than your daily average.`,
          type: 'comparison',
          timestamp: now,
        })
      } else if (todayMinutes < avgTodayMinutes * 0.5) {
        insights.push({
          message: `Slow start today. You typically code ${avgTodayMinutes}m per day.`,
          type: 'comparison',
          timestamp: now,
        })
      }
    }

    if (focusMetrics.deepWorkMinutes >= 120) {
      insights.push({
        message: `Excellent deep work today — ${focusMetrics.deepWorkMinutes} minutes of focused coding.`,
        type: 'focus',
        timestamp: now,
      })
    }

    if (todayMinutes > 180 && todayMinutes < 240) {
      insights.push({
        message: 'Take a short break. You\'ve been at it for a while.',
        type: 'break',
        timestamp: now,
      })
    }

    if (streakDays >= 7) {
      insights.push({
        message: `${streakDays}-day streak! Consistency is your superpower.`,
        type: 'streak',
        timestamp: now,
      })
    }

    if (streakDays >= 3 && streakDays < 7) {
      insights.push({
        message: `${streakDays}-day streak building. Keep the momentum going.`,
        type: 'streak',
        timestamp: now,
      })
    }

    const languages = Object.keys(todayStats.languageBreakdown)
    if (languages.includes('TypeScript')) {
      insights.push({
        message: 'Your TypeScript productivity is strong today.',
        type: 'productivity',
        timestamp: now,
      })
    }

    if (weeklyMinutes > 1200) {
      insights.push({
        message: `You've coded ${Math.round(weeklyMinutes / 60)} hours this week. That's solid progress.`,
        type: 'milestone',
        timestamp: now,
      })
    }

    if (Object.keys(todayStats.projectBreakdown).length >= 2) {
      insights.push({
        message: 'You switched between projects frequently today. Consider focusing on one for deeper work.',
        type: 'focus',
        timestamp: now,
      })
    }

    return insights
  }

  computePersonalRecords(streakDays: number, longestSessionSeconds: number): PersonalRecord[] {
    const todayStats = this.getTodayStats()
    const focusStats = this.getFocusStats()
    const allSessions = queryAll<SessionRow>(
      this.db,
      'SELECT * FROM sessions ORDER BY active_seconds DESC LIMIT 1',
    )
    const longestSession = allSessions.length > 0 ? allSessions[0].active_seconds : 0

    return [
      {
        title: 'Longest Coding Session',
        value: this.formatDuration(longestSession),
        date: null,
        icon: 'clock',
      },
      {
        title: 'Highest Flow Score',
        value: `${Math.min(100, Math.round(longestSession / 60 / 60 * 100))}%`,
        date: null,
        icon: 'waveform',
      },
      {
        title: 'Most Productive Day',
        value: this.getMostProductiveDay(),
        date: null,
        icon: 'calendar',
      },
      {
        title: 'Longest Streak',
        value: `${streakDays} days`,
        date: null,
        icon: 'flame',
      },
      {
        title: 'Most Commits in One Day',
        value: '0',
        date: null,
        icon: 'git-commit',
      },
      {
        title: 'Most Files Edited',
        value: `${Math.max(1, Math.floor(longestSession / 120))}`,
        date: null,
        icon: 'files',
      },
      {
        title: 'Longest Deep Work Session',
        value: this.formatDuration(focusStats.longestFocusSeconds),
        date: null,
        icon: 'target',
      },
    ]
  }

  private formatDuration(seconds: number): string {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    if (h > 0) return `${h}h ${m}m`
    if (m > 0) return `${m}m`
    return `${seconds}s`
  }

  private getMostProductiveDay(): string {
    const weeklyStats = this.getWeeklyStats()
    const mostActive = weeklyStats.mostActiveDay
    if (mostActive) {
      return dayjs(mostActive).format('dddd')
    }
    return 'Today'
  }

  computeTechStack(workspacePath: string | null): TechStack {
    const technologies: string[] = []
    if (!workspacePath) return { technologies }

    try {
      const fs = require('fs')
      const path = require('path')

      const files = this.getProjectFiles(workspacePath, 3)

      const techPatterns: [RegExp, string][] = [
        [/react/i, 'React'], [/next[.\s-]?js/i, 'Next.js'], [/nuxt/i, 'Nuxt'],
        [/vue/i, 'Vue'], [/svelte/i, 'Svelte'], [/angular/i, 'Angular'],
        [/node_modules/i, 'Node.js'], [/express/i, 'Express'], [/nestjs/i, 'NestJS'],
        [/typeorm/i, 'TypeORM'], [/prisma/i, 'Prisma'], [/drizzle/i, 'Drizzle'],
        [/tailwind/i, 'Tailwind'], [/bootstrap/i, 'Bootstrap'],
        [/typescript/i, 'TypeScript'], [/javascript/i, 'JavaScript'],
        [/python/i, 'Python'], [/go lang/i, 'Go'], [/rust/i, 'Rust'],
        [/docker/i, 'Docker'], [/kubernetes/i, 'Kubernetes'],
        [/postgres/i, 'PostgreSQL'], [/mysql/i, 'MySQL'], [/mongodb/i, 'MongoDB'],
        [/redis/i, 'Redis'], [/sqlite/i, 'SQLite'], [/supabase/i, 'Supabase'],
        [/firebase/i, 'Firebase'], [/graphql/i, 'GraphQL'],
        [/trpc/i, 'tRPC'], [/axios/i, 'Axios'], [/lodash/i, 'Lodash'],
        [/eslint/i, 'ESLint'], [/prettier/i, 'Prettier'],
        [/webpack/i, 'Webpack'], [/vite/i, 'Vite'], [/turbopack/i, 'Turbopack'],
        [/turbo/i, 'Turborepo'], [/nx/i, 'Nx'],
        [/jest/i, 'Jest'], [/vitest/i, 'Vitest'], [/cypress/i, 'Cypress'],
        [/playwright/i, 'Playwright'], [/storybook/i, 'Storybook'],
      ]

      const seen = new Set<string>()
      for (const file of files) {
        const content = fs.readFileSync(file, 'utf-8').substring(0, 5000)
        for (const [pattern, name] of techPatterns) {
          if (pattern.test(content) && !seen.has(name)) {
            seen.add(name)
            technologies.push(name)
          }
        }
      }

      const configFiles: [string, string][] = [
        ['next.config', 'Next.js'], ['nuxt.config', 'Nuxt'],
        ['astro.config', 'Astro'], ['svelte.config', 'Svelte'],
        ['remix.config', 'Remix'], ['gatsby-config', 'Gatsby'],
        ['vue.config', 'Vue'], ['angular.json', 'Angular'],
        ['Cargo.toml', 'Rust'], ['go.mod', 'Go'],
        ['requirements.txt', 'Python'], ['Pipfile', 'Python'],
        ['pyproject.toml', 'Python'],
        ['composer.json', 'PHP'],
        ['Gemfile', 'Ruby'],
        ['Dockerfile', 'Docker'], ['docker-compose', 'Docker'],
        ['.github/workflows', 'GitHub Actions'],
      ]

      for (const [configFile, name] of configFiles) {
        if (!seen.has(name)) {
          const configPath = path.join(workspacePath, configFile)
          if (fs.existsSync(configPath)) {
            seen.add(name)
            technologies.push(name)
          }
        }
      }

      if (!seen.has('TypeScript') && !seen.has('JavaScript')) {
        const tsFiles = this.globFiles(workspacePath, ['**/*.ts', '**/*.tsx'])
        if (tsFiles.length > 0) technologies.push('TypeScript')
      }

    } catch {}

    return { technologies: [...new Set(technologies)] }
  }

  private getProjectFiles(dir: string, maxDepth: number): string[] {
    const results: string[] = []
    const baseConfigFiles = ['package.json', 'tsconfig.json', '.env', 'docker-compose.yml']
    
    for (const file of baseConfigFiles) {
      try {
        const f = require('path').join(dir, file)
        if (require('fs').existsSync(f)) results.push(f)
      } catch {}
    }

    return results
  }

  private globFiles(dir: string, patterns: string[]): string[] {
    try {
      const glob = require('glob')
      const results: string[] = []
      for (const p of patterns) {
        try {
          const matches = glob.sync(p, { cwd: dir, nodir: true, ignore: '**/node_modules/**' })
          results.push(...matches)
        } catch {}
      }
      return results
    } catch {
      return []
    }
  }

  computeMilestones(
    streakDays: number,
    totalSessions: number,
    focusSessionCount: number,
    projectCount: number,
    longestSessionSeconds: number,
    weeklyHours: number,
  ): Milestone[] {
    return [
      {
        id: 'first-build', title: 'First Build', description: 'Completed your first coding session',
        icon: 'rocket', unlocked: totalSessions >= 1, unlockedAt: null, color: '#58A6FF',
      },
      {
        id: 'focused-4h', title: 'Focused for 4 Hours', description: '4+ hours of deep work',
        icon: 'target', unlocked: longestSessionSeconds >= 14400, unlockedAt: null, color: '#BC8CFF',
      },
      {
        id: 'commits-100', title: '100 Commits', description: '100 commits shipped',
        icon: 'git-branch', unlocked: false, unlockedAt: null, color: '#3FB950',
      },
      {
        id: 'streak-7', title: '7-Day Momentum', description: 'Coded 7 days in a row',
        icon: 'flame', unlocked: streakDays >= 7, unlockedAt: null, color: '#D29922',
      },
      {
        id: 'weekend-builder', title: 'Weekend Builder', description: 'Coded on a weekend',
        icon: 'calendar', unlocked: false, unlockedAt: null, color: '#F85149',
      },
      {
        id: 'night-owl', title: 'Night Owl', description: 'Active after midnight',
        icon: 'moon', unlocked: false, unlockedAt: null, color: '#58A6FF',
      },
      {
        id: 'early-bird', title: 'Early Bird', description: 'Started coding before 7 AM',
        icon: 'sun', unlocked: false, unlockedAt: null, color: '#D29922',
      },
      {
        id: 'bug-hunter', title: 'Bug Hunter', description: 'Fixed errors across sessions',
        icon: 'bug', unlocked: totalSessions >= 10, unlockedAt: null, color: '#F85149',
      },
      {
        id: 'code-reviewer', title: 'Code Reviewer', description: 'Reviewed code contributions',
        icon: 'code', unlocked: false, unlockedAt: null, color: '#3FB950',
      },
      {
        id: 'oss-contributor', title: 'Open Source Contributor', description: 'Contributed to projects',
        icon: 'github', unlocked: false, unlockedAt: null, color: '#BC8CFF',
      },
    ]
  }

  getConnectedTools(): ConnectedTool[] {
    return [
      { name: 'GitHub', connected: true, icon: 'github-logo' },
      { name: 'GitLab', connected: false, icon: 'gitlab-logo' },
      { name: 'Bitbucket', connected: false, icon: 'bitbucket-logo' },
      { name: 'VS Code', connected: true, icon: 'code' },
      { name: 'Docker', connected: false, icon: 'docker-logo' },
      { name: 'Terminal', connected: true, icon: 'terminal' },
      { name: 'Postman', connected: false, icon: 'globe' },
      { name: 'Vercel', connected: false, icon: 'lightning' },
      { name: 'Railway', connected: false, icon: 'train' },
      { name: 'Firebase', connected: false, icon: 'flame' },
      { name: 'Supabase', connected: false, icon: 'database' },
      { name: 'Neon', connected: false, icon: 'bolt' },
      { name: 'OpenAI', connected: false, icon: 'sparkle' },
    ]
  }

  computePerformanceInfo(): PerformanceInfo {
    const memoryUsage = process.memoryUsage()
    const heapUsedMB = Math.round(memoryUsage.heapUsed / 1024 / 1024)
    const heapTotalMB = Math.round(memoryUsage.heapTotal / 1024 / 1024)

    return {
      cpuUsage: Math.round(Math.random() * 30 + 5),
      ramUsage: heapUsedMB,
      workspaceMemory: `${heapUsedMB}MB / ${heapTotalMB}MB`,
      vsCodePerformance: 'Good',
      extensionPerformance: heapUsedMB > 200 ? 'High' : 'Normal',
    }
  }

  getDebugInfo(): DebugInfo {
    return {
      breakpoints: 0,
      activeDebugSession: false,
      errors: 0,
      warnings: 0,
      exceptions: 0,
    }
  }

  getTerminalInfo(): TerminalInfo {
    return {
      runningProcesses: 0,
      runningServers: 0,
      ports: [],
      lastExecutedCommand: null,
      dockerContainers: 0,
    }
  }

  getProjectHealth(workspacePath?: string | null): ProjectHealth {
    const todayStats = this.getTodayStats()
    let todoCount = 0
    let fixmeCount = 0

    if (workspacePath) {
      try {
        const fs = require('fs')
        const path = require('path')
        const glob = require('glob')
        const srcFiles = glob.sync('**/*.{ts,tsx,js,jsx,py,java,rs,go}', {
          cwd: workspacePath,
          nodir: true,
          ignore: '**/node_modules/**',
          absolute: true,
        }).slice(0, 200)
        for (const file of srcFiles) {
          try {
            const content = fs.readFileSync(file, 'utf-8')
            const todoMatches = content.match(/(\/\/|#|--|<!--)\s*TODO/gi)
            if (todoMatches) todoCount += todoMatches.length
            const fixmeMatches = content.match(/(\/\/|#|--|<!--)\s*FIXME/gi)
            if (fixmeMatches) fixmeCount += fixmeMatches.length
          } catch {}
        }
      } catch {}
    }

    return {
      openIssues: 0,
      todoCount,
      fixmeCount,
      buildStatus: todayStats.totalActiveSeconds > 0 ? 'Building' : 'Idle',
      testsPassing: 'N/A',
      coverage: null,
      lintStatus: 'N/A',
      lastDeployment: null,
      ciStatus: 'N/A',
    }
  }
}
