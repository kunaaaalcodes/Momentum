import type { SqlJsDatabase } from '../database/sqljs-types'
import { ExportData, ProjectStats, LanguageStats } from '../types'
import { AnalyticsService } from '../analytics/AnalyticsService'
import { GitService } from '../git/GitService'
import { SessionRepository } from '../database/repositories/SessionRepository'
import dayjs from 'dayjs'
import { EXTENSION_VERSION } from '../core/constants'

export class Exporter {
  private sessionRepository: SessionRepository

  constructor(
    private db: SqlJsDatabase,
    private analytics: AnalyticsService,
    private gitService: GitService,
  ) {
    this.sessionRepository = new SessionRepository(db)
  }

  collectExportData(): ExportData {
    const todayStats = this.analytics.getTodayStats()
    const projectStats = this.analytics.getProjectStats()
    const languageStats = this.analytics.getLanguageStats()
    const sessions = this.sessionRepository.findAll(100)
    const gitData = this.gitService.getGitData()

    const totalCodingSeconds = projectStats.reduce((sum, p) => sum + p.totalSeconds, 0)
    const totalCodingTime = this.formatDuration(totalCodingSeconds)

    return {
      generatedAt: new Date().toISOString(),
      version: EXTENSION_VERSION,
      summary: {
        totalCodingTime,
        totalCodingSeconds,
        sessionCount: sessions.length,
        projectCount: projectStats.length,
        languageCount: languageStats.length,
      },
      dailyStats: [todayStats],
      projects: projectStats,
      sessions,
      languages: languageStats,
      git: gitData,
    }
  }

  toMarkdown(data: ExportData): string {
    const lines: string[] = [
      `# Momentum Report`,
      ``,
      `Generated: ${dayjs(data.generatedAt).format('YYYY-MM-DD HH:mm')}`,
      `Version: ${data.version}`,
      ``,
      `## Summary`,
      ``,
      `| Metric | Value |`,
      `|--------|-------|`,
      `| Total Coding Time | ${data.summary.totalCodingTime} |`,
      `| Sessions | ${data.summary.sessionCount} |`,
      `| Projects | ${data.summary.projectCount} |`,
      `| Languages | ${data.summary.languageCount} |`,
      ``,
      `## Git`,
      ``,
      `| Metric | Value |`,
      `|--------|-------|`,
      `| Repository | ${data.git.repository || 'N/A'} |`,
      `| Branch | ${data.git.branch || 'N/A'} |`,
      `| Commits | ${data.git.commitCount} |`,
      `| Last Commit | ${data.git.lastCommitAt ? dayjs(data.git.lastCommitAt).format('YYYY-MM-DD HH:mm') : 'N/A'} |`,
      ``,
    ]

    if (data.projects.length > 0) {
      lines.push(`## Projects`, ``)
      lines.push(`| Project | Time | Sessions | Last Active |`)
      lines.push(`|---------|------|----------|-------------|`)
      for (const p of data.projects) {
        lines.push(
          `| ${p.projectName} | ${this.formatDuration(p.totalSeconds)} | ${p.sessionCount} | ${p.lastActive ? dayjs(p.lastActive).format('YYYY-MM-DD') : 'N/A'} |`,
        )
      }
      lines.push(``)
    }

    if (data.languages.length > 0) {
      lines.push(`## Languages`, ``)
      lines.push(`| Language | Time | Share |`)
      lines.push(`|----------|------|-------|`)
      for (const l of data.languages) {
        lines.push(`| ${l.language} | ${this.formatDuration(l.totalSeconds)} | ${l.percentage}% |`)
      }
      lines.push(``)
    }

    if (data.sessions.length > 0) {
      lines.push(`## Recent Sessions`, ``)
      lines.push(`| Start | Duration | Focus |`)
      lines.push(`|-------|----------|-------|`)
      const recentSessions = data.sessions.slice(0, 10)
      for (const s of recentSessions) {
        lines.push(
          `| ${dayjs(s.startTime).format('MM/DD HH:mm')} | ${this.formatDuration(s.activeSeconds)} | ${s.isFocus ? '✓' : '✗'} |`,
        )
      }
      lines.push(``)
    }

    return lines.join('\n')
  }

  toJSON(data: ExportData): string {
    return JSON.stringify(data, null, 2)
  }

  toCSV(data: ExportData): string {
    const lines: string[] = ['Type,Key,Value']

    lines.push(`Summary,Total Time,${data.summary.totalCodingTime}`)
    lines.push(`Summary,Sessions,${data.summary.sessionCount}`)
    lines.push(`Summary,Projects,${data.summary.projectCount}`)
    lines.push(`Summary,Languages,${data.summary.languageCount}`)

    lines.push(``)
    lines.push(`Git,Repository,${data.git.repository || 'N/A'}`)
    lines.push(`Git,Branch,${data.git.branch || 'N/A'}`)
    lines.push(`Git,Commits,${data.git.commitCount}`)
    lines.push(`Git,Last Commit,${data.git.lastCommitAt || 'N/A'}`)

    lines.push(``)
    lines.push(`Project,Name,Time (hours)`)
    for (const p of data.projects) {
      lines.push(`Project,${p.projectName},${(p.totalSeconds / 3600).toFixed(2)}`)
    }

    lines.push(``)
    lines.push(`Language,Name,Time (hours),Share (%)`)
    for (const l of data.languages) {
      lines.push(`Language,${l.language},${(l.totalSeconds / 3600).toFixed(2)},${l.percentage}`)
    }

    lines.push(``)
    lines.push(`Session,Start,Duration (min),Focus`)
    for (const s of data.sessions.slice(0, 20)) {
      lines.push(
        `Session,${s.startTime},${(s.activeSeconds / 60).toFixed(1)},${s.isFocus ? 'Yes' : 'No'}`,
      )
    }

    return lines.join('\n')
  }

  private formatDuration(seconds: number): string {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    if (h > 0) return `${h}h ${m}m`
    if (m > 0) return `${m}m`
    return `${seconds}s`
  }
}