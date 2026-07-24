import * as vscode from 'vscode'
import * as fs from 'fs'
import { EVENT_BUS_CHANNELS, DASHBOARD_UPDATE_INTERVAL_MS } from '../core/constants'
import { AnalyticsService } from '../analytics/AnalyticsService'
import { GitService } from '../git/GitService'
import { SessionTracker } from '../tracker/SessionTracker'
import { eventBus } from '../core/Events'
import { logger } from '../core/Logger'

export class DashboardProvider implements vscode.WebviewViewProvider {
  private _view: vscode.WebviewView | undefined
  private disposables: vscode.Disposable[] = []
  private updateInterval: ReturnType<typeof setInterval> | null = null

  constructor(
    private readonly extensionUri: vscode.Uri,
    private analytics: AnalyticsService,
    private gitService: GitService,
    private sessionTracker: SessionTracker,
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

    const payload = {
      todayStats: this.analytics.getTodayStats(),
      weeklyStats: this.analytics.getWeeklyStats(),
      projectStats: this.analytics.getProjectStats(),
      languageStats: this.analytics.getLanguageStats(),
      focusStats: this.analytics.getFocusStats(),
      gitData: this.gitService.getGitData(),
      sessionHistory: this.analytics.getSessionHistory(10),
      averageSessionSeconds: this.analytics.getAverageSessionSeconds(),
      longestSessionSeconds: this.analytics.getLongestSessionSeconds(),
      isTracking: this.sessionTracker.getIsTracking(),
      logoUri,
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
  <title>DevPulse</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; text-align: center; }
    h1 { color: var(--vscode-editor-foreground); }
    p { color: var(--vscode-descriptionForeground); }
  </style>
</head>
<body>
  <div class="container">
    <h1>DevPulse</h1>
    <p>Dashboard loading... Please run <code>pnpm build:webview</code> to build the dashboard.</p>
  </div>
</body>
</html>`
  }
}
