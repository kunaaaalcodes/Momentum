import * as vscode from 'vscode'
import { logger } from '../core/Logger'
import { STATUS_BAR_UPDATE_INTERVAL_MS } from '../core/constants'
import { AnalyticsService } from '../analytics/AnalyticsService'

export class StatusBarManager {
  private statusBarItem: vscode.StatusBarItem
  private updateInterval: ReturnType<typeof setInterval> | null = null

  constructor(private analytics: AnalyticsService) {
    this.statusBarItem = vscode.window.createStatusBarItem({
      alignment: vscode.StatusBarAlignment.Left,
      priority: 100,
      name: 'DevPulse',
    })
  }

  activate(context: vscode.ExtensionContext): void {
    this.statusBarItem.text = 'DevPulse 0m'
    this.statusBarItem.tooltip = 'Click to open DevPulse Dashboard'
    this.statusBarItem.command = 'devpulse.openDashboard'
    this.statusBarItem.show()

    this.updateInterval = setInterval(() => this.refresh(), STATUS_BAR_UPDATE_INTERVAL_MS)
    this.refresh()

    context.subscriptions.push(this.statusBarItem)
    logger.info('StatusBar activated')
  }

  private refresh(): void {
    try {
      const stats = this.analytics.getTodayStats()
      const hours = Math.floor(stats.totalActiveSeconds / 3600)
      const minutes = Math.floor((stats.totalActiveSeconds % 3600) / 60)

      let timeStr: string
      if (hours > 0) {
        timeStr = `${hours}h ${minutes}m`
      } else {
        timeStr = `${minutes}m`
      }

      this.statusBarItem.text = `DevPulse ${timeStr}`
      this.statusBarItem.tooltip = `DevPulse — ${timeStr} coding today\nClick to open dashboard`
      logger.debug(`StatusBar updated: ${timeStr}`)
    } catch (err) {
      this.statusBarItem.text = 'DevPulse ?m'
      logger.error('StatusBar refresh failed', err)
    }
  }

  dispose(): void {
    if (this.updateInterval) clearInterval(this.updateInterval)
    this.statusBarItem.dispose()
  }
}