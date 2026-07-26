import * as vscode from 'vscode'
import { COMMANDS } from '../core/constants'
import { logger } from '../core/Logger'
import { DashboardProvider } from '../dashboard/DashboardProvider'
import { SessionTracker } from '../tracker/SessionTracker'
import { AnalyticsService } from '../analytics/AnalyticsService'
import { Exporter } from '../export/Exporter'
import { resetDatabase } from '../database/Database'

export function registerCommands(
  context: vscode.ExtensionContext,
  dashboardProvider: DashboardProvider,
  sessionTracker: SessionTracker,
  analytics: AnalyticsService,
  exporter: Exporter,
  storagePath: string,
): void {
  const openDashboard = vscode.commands.registerCommand(COMMANDS.OPEN_DASHBOARD, () => {
    vscode.commands.executeCommand('workbench.view.extension.momentum')
  })

  const exportReport = vscode.commands.registerCommand(COMMANDS.EXPORT_REPORT, async () => {
    const format = await vscode.window.showQuickPick(['Markdown', 'JSON', 'CSV'], {
      placeHolder: 'Select export format',
    })

    if (!format) return

    const data = exporter.collectExportData()
    let content: string
    let ext: string

    switch (format.toLowerCase()) {
      case 'json':
        content = exporter.toJSON(data)
        ext = 'json'
        break
      case 'csv':
        content = exporter.toCSV(data)
        ext = 'csv'
        break
      default:
        content = exporter.toMarkdown(data)
        ext = 'md'
    }

    const uri = await vscode.window.showSaveDialog({
      filters: { [format]: [ext] },
      defaultUri: vscode.Uri.file(`momentum-report-${new Date().toISOString().slice(0, 10)}.${ext}`),
    })

    if (uri) {
      await vscode.workspace.fs.writeFile(uri, Buffer.from(content, 'utf-8'))
      vscode.window.showInformationMessage(`Momentum report exported to ${uri.fsPath}`)
    }
  })

  const startSession = vscode.commands.registerCommand(COMMANDS.START_SESSION, () => {
    try {
      sessionTracker.startSession()
      vscode.window.showInformationMessage('Momentum: Session started')
    } catch (error) {
      vscode.window.showErrorMessage(`Momentum: ${(error as Error).message}`)
    }
  })

  const stopSession = vscode.commands.registerCommand(COMMANDS.STOP_SESSION, () => {
    sessionTracker.stopSession()
    vscode.window.showInformationMessage('Momentum: Session stopped')
  })

  const resetData = vscode.commands.registerCommand(COMMANDS.RESET_DATA, async () => {
    const confirm = await vscode.window.showWarningMessage(
      'Are you sure you want to reset all Momentum data? This cannot be undone.',
      { modal: true },
      'Yes, reset everything',
    )

    if (confirm) {
      resetDatabase(storagePath)
      vscode.window.showInformationMessage('Momentum: All data has been reset')
    }
  })

  const todayStats = vscode.commands.registerCommand(COMMANDS.TODAY_STATS, async () => {
    const stats = analytics.getTodayStats()
    const hours = Math.floor(stats.totalActiveSeconds / 3600)
    const minutes = Math.floor((stats.totalActiveSeconds % 3600) / 60)

    const message = [
      `## Momentum — Today's Stats`,
      ``,
      `**Coding Time:** ${hours}h ${minutes}m`,
      `**Sessions:** ${stats.sessionCount}`,
      `**Focus Time:** ${Math.floor(stats.focusSeconds / 60)}m`,
      ``,
      `**Projects:**`,
      ...Object.entries(stats.projectBreakdown)
        .sort(([, a], [, b]) => b - a)
        .map(([name, sec]) => `  • ${name} — ${Math.floor(sec / 60)}m`),
    ].join('\n')

    vscode.window.showInformationMessage(message, { modal: true })
  })

  context.subscriptions.push(
    openDashboard,
    exportReport,
    startSession,
    stopSession,
    resetData,
    todayStats,
  )

  logger.info('Commands registered')
}