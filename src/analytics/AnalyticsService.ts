import type { SqlJsDatabase } from '../database/sqljs-types'
import dayjs from 'dayjs'
import { DailyStats, WeeklyStats, ProjectStats, LanguageStats, FocusStats } from '../types'
import { queryAllCamel, queryOneCamel, queryAll, queryOne } from '../database/helpers'

interface SessionRow {
  id: string
  project_id: string
  active_seconds: number
  is_focus: number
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

  getSessionHistory(limit = 20): Array<{
    id: string
    projectName: string
    startTime: string
    endTime: string | null
    activeSeconds: number
    isFocus: boolean
  }> {
    type HistoryRow = {
      id: string
      project_name: string
      start_time: string
      end_time: string | null
      active_seconds: number
      is_focus: number
    }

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
    }))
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
}