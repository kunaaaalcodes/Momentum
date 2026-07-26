import * as vscode from 'vscode'
import * as fs from 'fs'
import { EVENT_BUS_CHANNELS, DASHBOARD_UPDATE_INTERVAL_MS } from '../core/constants'
import { AnalyticsService } from '../analytics/AnalyticsService'
import { GitService } from '../git/GitService'
import { SessionTracker } from '../tracker/SessionTracker'
import { ActivityTracker } from '../tracker/ActivityTracker'
import { eventBus } from '../core/Events'
import { logger } from '../core/Logger'
import type { DashboardPayload } from '../types'

export class DashboardProvider implements vscode.WebviewViewProvider {
  private _view: vscode.WebviewView | undefined
  private disposables: vscode.Disposable[] = []
  private updateInterval: ReturnType<typeof setInterval> | null = null

  constructor(
    private readonly extensionUri: vscode.Uri,
    private analytics: AnalyticsService,
    private gitService: GitService,
    private sessionTracker: SessionTracker,
    private activityTracker: ActivityTracker,
  ) {}

  resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken,
  ): void {
    this._view = webviewView

    webviewView.webview.options = {
      enableScripts: true,
      retainContextWhenHidden: true,
      localResourceRoots: [
        vscode.Uri.joinPath(this.extensionUri, 'dashboard', 'webview', 'dist'),
      ],
    }

    webviewView.webview.html = this.getHtmlContent(webviewView.webview)

    webviewView.webview.onDidReceiveMessage((message) => {
      logger.debug('Dashboard received message', message)
      this.handleMessage(message)
    })

    webviewView.onDidDispose(() => {
      logger.info('Dashboard view disposed')
      this._view = undefined
      this.stopAutoRefresh()
      this.disposables.forEach((d) => d.dispose())
    })

    this.startAutoRefresh()

    eventBus.on(EVENT_BUS_CHANNELS.ACTIVITY_RECORDED, () => this.refresh())
  }

  private refresh(): void {
    if (!this._view) {
      logger.warn('Dashboard refresh skipped: no view')
      return
    }

    this.gitService.updateGitInfo()

    const logoUri = this._view.webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, 'dashboard', 'webview', 'dist', 'logo.png'),
    ).toString()

    const gitData = this.gitService.getGitData()
    const todayStats = this.analytics.getTodayStats()
    const weeklyStats = this.analytics.getWeeklyStats()
    const isTracking = this.sessionTracker.getIsTracking()
    const streakDays = this.analytics.getStreakDays()
    const focusStats = this.analytics.getFocusStats()

    const workspaceFolders = vscode.workspace.workspaceFolders
    const projectName = workspaceFolders?.[0]?.name ?? null
    const workspacePath = workspaceFolders?.[0]?.uri?.fsPath ?? null

    const activeEditor = vscode.window.activeTextEditor
    const currentFile = activeEditor?.document?.uri?.scheme === 'file' ? activeEditor.document.uri.fsPath : null
    const activeLanguage = activeEditor?.document?.uri?.scheme === 'file' ? activeEditor.document.languageId : null

    const accumulatedSeconds = this.activityTracker.getAccumulatedSeconds()
    const currentSeconds = todayStats.totalActiveSeconds + accumulatedSeconds

    const liveSession = this.analytics.computeLiveSessionInfo(
      isTracking,
      this.activityTracker.isCurrentlyIdle(),
      0,
      currentSeconds,
      currentFile ?? this.activityTracker.currentFilePath,
      projectName,
      activeLanguage ?? this.activityTracker.activeLanguage,
      this.activityTracker.linesWritten,
      this.activityTracker.linesDeleted,
      this.activityTracker.keystrokes,
      this.activityTracker.filesEdited,
      this.activityTracker.interruptions,
    )

    const workspaceInfo = this.analytics.computeWorkspaceInfo(gitData, projectName, workspacePath)
    const shippingActivity = this.analytics.computeShippingActivity(gitData)
    const focusMetrics = this.analytics.computeFocusMetrics(todayStats, weeklyStats, this.analytics.getLongestSessionSeconds(), streakDays)
    const aiCoach = this.analytics.computeAiCoachInsights(todayStats, weeklyStats, focusMetrics, streakDays, currentSeconds)
    const projectHealth = this.analytics.getProjectHealth(workspacePath)
    const terminalInfo = this.analytics.getTerminalInfo()
    const debugInfo = this.analytics.getDebugInfo()
    const performanceInfo = this.analytics.computePerformanceInfo()
    const connectedTools = this.analytics.getConnectedTools()
    const personalRecords = this.analytics.computePersonalRecords(streakDays, this.analytics.getLongestSessionSeconds())
    const techStack = this.analytics.computeTechStack(workspacePath)
    const milestones = this.analytics.computeMilestones(
      streakDays,
      this.analytics.getTotalSessionCount(),
      focusStats.focusSessionCount,
      this.analytics.getProjectStats().length,
      this.analytics.getLongestSessionSeconds(),
      Math.round(weeklyStats.totalActiveSeconds / 3600),
    )
    const weeklyProgress = this.analytics.getWeeklyProgress()

    const hour = new Date().getHours()
    let greeting = 'Good night'
    if (hour >= 5 && hour < 12) greeting = 'Good morning'
    else if (hour >= 12 && hour < 17) greeting = 'Good afternoon'
    else if (hour >= 17 && hour < 21) greeting = 'Good evening'

    const payload: DashboardPayload = {
      todayStats,
      weeklyStats,
      projectStats: this.analytics.getProjectStats(),
      languageStats: this.analytics.getLanguageStats(),
      focusStats,
      gitData,
      sessionHistory: this.analytics.getSessionHistory(10),
      averageSessionSeconds: this.analytics.getAverageSessionSeconds(),
      longestSessionSeconds: this.analytics.getLongestSessionSeconds(),
      isTracking,
      logoUri,
      liveSession,
      workspaceInfo,
      shippingActivity,
      focusMetrics,
      aiCoach,
      projectHealth,
      terminalInfo,
      debugInfo,
      performanceInfo,
      connectedTools,
      personalRecords,
      techStack,
      milestones,
      weeklyProgress,
      streakDays,
      greeting,
    }

    logger.debug('Dashboard sending update', { todaySeconds: payload.todayStats.totalActiveSeconds })
    this._view.webview.postMessage({ type: 'update', payload })
  }

  private startAutoRefresh(): void {
    this.refresh()
    this.updateInterval = setInterval(() => this.refresh(), DASHBOARD_UPDATE_INTERVAL_MS)
  }

  private stopAutoRefresh(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval)
      this.updateInterval = null
    }
  }

  private handleMessage(message: { type: string; payload?: unknown }): void {
    logger.debug('Dashboard handleMessage', message)
    switch (message.type) {
      case 'ready':
        logger.info('Dashboard webview is ready')
        this.refresh()
        break
      case 'command':
        this.handleCommand(message.payload as string)
        break
    }
  }

  private handleCommand(command: string): void {
    vscode.commands.executeCommand(command)
  }

  private getHtmlContent(webview: vscode.Webview): string {
    const distPath = vscode.Uri.joinPath(
      this.extensionUri,
      'dashboard',
      'webview',
      'dist',
    )

    let htmlPath: vscode.Uri
    try {
      htmlPath = vscode.Uri.joinPath(distPath, 'index.html')
      const htmlBytes = fs.readFileSync(htmlPath.fsPath, 'utf-8')
      return htmlBytes.replace(
        /(src|href)="\.\/([^"]+)"/g,
        (_, attr, file) => {
          const fileUri = webview.asWebviewUri(vscode.Uri.joinPath(distPath, file))
          return `${attr}="${fileUri}"`
        },
      )
    } catch {
      return this.getFallbackHtml()
    }
  }

  private getFallbackHtml(): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Momentum</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; background: #09090B; color: #FAFAFA; }
    .container { max-width: 600px; margin: 0 auto; text-align: center; }
    h1 { color: #FAFAFA; }
    p { color: #A1A1AA; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Momentum</h1>
    <p>Dashboard loading... Please run <code>pnpm build:webview</code> to build the dashboard.</p>
  </div>
</body>
</html>`
  }
}
