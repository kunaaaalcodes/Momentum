import * as vscode from 'vscode'
import { initDatabase, closeDatabase } from './database/Database'
import { configManager } from './core/Config'
import { eventBus } from './core/Events'
import { logger } from './core/Logger'
import { ActivityTracker } from './tracker/ActivityTracker'
import { SessionTracker } from './tracker/SessionTracker'
import { WorkspaceTracker } from './tracker/WorkspaceTracker'
import { FileTracker } from './tracker/FileTracker'
import { AnalyticsService } from './analytics/AnalyticsService'
import { GitService } from './git/GitService'
import { StatusBarManager } from './statusbar/StatusBarManager'
import { DashboardProvider } from './dashboard/DashboardProvider'
import { registerCommands } from './commands/index'
import { Exporter } from './export/Exporter'

let sessionTracker: SessionTracker
let activityTracker: ActivityTracker
let workspaceTracker: WorkspaceTracker
let fileTracker: FileTracker
let analyticsService: AnalyticsService
let gitService: GitService
let statusBarManager: StatusBarManager
let dashboardProvider: DashboardProvider
let exporter: Exporter

export async function activate(context: vscode.ExtensionContext) {
  logger.initOutputChannel()
  logger.info('Momentum activating...')

  logger.info(`Extension path: ${context.extensionUri.fsPath}`)
  logger.info(`Global storage path: ${context.globalStorageUri.fsPath}`)

  const storagePath = context.globalStorageUri.fsPath

  try {
    const db = await initDatabase(storagePath)
    logger.info('Database initialized successfully')

    analyticsService = new AnalyticsService(db)
    gitService = new GitService()

    activityTracker = new ActivityTracker(db)
    sessionTracker = new SessionTracker(db, activityTracker)
    workspaceTracker = new WorkspaceTracker()
    fileTracker = new FileTracker(db)

    dashboardProvider = new DashboardProvider(
      context.extensionUri,
      analyticsService,
      gitService,
      sessionTracker,
      activityTracker,
    )

    context.subscriptions.push(
      vscode.window.registerWebviewViewProvider('momentum.dashboard', dashboardProvider),
    )

    exporter = new Exporter(db, analyticsService, gitService)
    statusBarManager = new StatusBarManager(analyticsService)

    activityTracker.activate(context)
    sessionTracker.activate()
    workspaceTracker.activate(context)
    gitService.activate(context)
    statusBarManager.activate(context)

    registerCommands(context, dashboardProvider, sessionTracker, analyticsService, exporter, storagePath)

    if (configManager.get('autoStartTracking')) {
      logger.info('Auto-start tracking enabled')
    }

    logger.info('Momentum activated successfully')
    logger.show()
  } catch (error) {
    logger.error('Failed to activate Momentum', error)
    vscode.window.showErrorMessage(
      `Momentum failed to activate: ${(error as Error).message}`,
    )
    logger.show()
  }
}

export function deactivate() {
  logger.info('Momentum deactivating...')

  sessionTracker?.dispose()
  activityTracker?.dispose()
  gitService?.dispose()
  statusBarManager?.dispose()
  fileTracker?.dispose()

  closeDatabase()
  eventBus.removeAll()

  logger.info('Momentum deactivated')
}