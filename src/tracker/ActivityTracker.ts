import * as vscode from 'vscode'
import type { SqlJsDatabase } from '../database/sqljs-types'
import { eventBus } from '../core/Events'
import { logger } from '../core/Logger'
import { EVENT_BUS_CHANNELS, IDLE_CHECK_INTERVAL_MS } from '../core/constants'
import { SessionRepository } from '../database/repositories/SessionRepository'
import { ActivityEventRepository } from '../database/repositories/ActivityEventRepository'
import { FileRepository } from '../database/repositories/FileRepository'
import { ProjectRepository } from '../database/repositories/ProjectRepository'

export class ActivityTracker {
  private sessionRepository: SessionRepository
  private activityEventRepository: ActivityEventRepository
  private fileRepository: FileRepository
  private projectRepository: ProjectRepository
  private idleTimer: ReturnType<typeof setInterval> | null = null
  private lastActivityTime: number = Date.now()
  private currentSessionId: string | null = null
  private accumulatedSeconds: number = 0
  private activityTickInterval: ReturnType<typeof setInterval> | null = null
  private isIdle: boolean = false
  private disposables: vscode.Disposable[] = []

  constructor(private db: SqlJsDatabase) {
    this.sessionRepository = new SessionRepository(db)
    this.activityEventRepository = new ActivityEventRepository(db)
    this.fileRepository = new FileRepository(db)
    this.projectRepository = new ProjectRepository(db)
  }

  activate(context: vscode.ExtensionContext): void {
    this.registerListeners(context)
    this.startIdleDetection()
    this.startActivityTick()
    logger.info('ActivityTracker activated')
  }

  private registerListeners(context: vscode.ExtensionContext): void {
    const onDidChangeTextDocument = vscode.workspace.onDidChangeTextDocument((e) => {
      this.recordActivity()
      this.trackFile(e.document.uri.fsPath, e.document.languageId)
    })

    const onDidSaveTextDocument = vscode.workspace.onDidSaveTextDocument((doc) => {
      this.recordActivity()
      this.activityEventRepository.create(this.currentSessionId!, 'file_save', doc.uri.fsPath)
    })

    const onDidChangeActiveTextEditor = vscode.window.onDidChangeActiveTextEditor((editor) => {
      if (editor) {
        this.recordActivity()
        this.trackFile(editor.document.uri.fsPath, editor.document.languageId)
      }
    })

    const onDidChangeWindowState = vscode.window.onDidChangeWindowState((state) => {
      if (state.focused) {
        this.recordActivity()
        if (this.isIdle) {
          this.resumeFromIdle()
        }
      }
    })

    context.subscriptions.push(
      onDidChangeTextDocument,
      onDidSaveTextDocument,
      onDidChangeActiveTextEditor,
      onDidChangeWindowState,
    )

    this.disposables.push(
      onDidChangeTextDocument,
      onDidSaveTextDocument,
      onDidChangeActiveTextEditor,
      onDidChangeWindowState,
    )
  }

  setCurrentSession(sessionId: string): void {
    this.currentSessionId = sessionId
    this.lastActivityTime = Date.now()
    this.accumulatedSeconds = 0
    this.isIdle = false
  }

  clearSession(): void {
    this.currentSessionId = null
    this.accumulatedSeconds = 0
  }

  private recordActivity(): void {
    this.lastActivityTime = Date.now()
    if (!this.currentSessionId) return

    if (this.isIdle) {
      this.resumeFromIdle()
      return
    }

    this.activityEventRepository.create(this.currentSessionId, 'active')
    eventBus.emit(EVENT_BUS_CHANNELS.ACTIVITY_RECORDED, { sessionId: this.currentSessionId })
  }

  private trackFile(filePath: string, language: string | null): void {
    if (!this.currentSessionId) return
    this.fileRepository.upsert(this.currentSessionId, filePath, language)
    eventBus.emit(EVENT_BUS_CHANNELS.FILE_CHANGED, { filePath, language })
  }

  private startIdleDetection(): void {
    this.idleTimer = setInterval(() => {
      if (!this.currentSessionId) return
      const idleMs = Date.now() - this.lastActivityTime
      const idleMinutes = idleMs / 60000
      const timeoutMinutes = 5

      if (idleMinutes >= timeoutMinutes && !this.isIdle) {
        this.isIdle = true
        this.activityEventRepository.create(this.currentSessionId, 'idle')
        eventBus.emit(EVENT_BUS_CHANNELS.IDLE_STARTED)
        logger.debug('Idle detected')
      }
    }, IDLE_CHECK_INTERVAL_MS)
  }

  private resumeFromIdle(): void {
    this.isIdle = false
    this.lastActivityTime = Date.now()
    if (this.currentSessionId) {
      this.activityEventRepository.create(this.currentSessionId, 'resume')
      eventBus.emit(EVENT_BUS_CHANNELS.IDLE_ENDED)
      logger.debug('Resumed from idle')
    }
  }

  private startActivityTick(): void {
    this.activityTickInterval = setInterval(() => {
      if (!this.currentSessionId || this.isIdle) return
      this.accumulatedSeconds++
    }, 1000)
  }

  getAccumulatedSeconds(): number {
    return this.accumulatedSeconds
  }

  flushAccumulatedTime(): number {
    const seconds = this.accumulatedSeconds
    this.accumulatedSeconds = 0
    return seconds
  }

  isCurrentlyIdle(): boolean {
    return this.isIdle
  }

  dispose(): void {
    if (this.idleTimer) clearInterval(this.idleTimer)
    if (this.activityTickInterval) clearInterval(this.activityTickInterval)
    this.disposables.forEach((d) => d.dispose())
  }
}