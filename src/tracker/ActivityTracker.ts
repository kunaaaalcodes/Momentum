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

  private _linesWritten: number = 0
  private _linesDeleted: number = 0
  private _keystrokes: number = 0
  private _filesEdited: Set<string> = new Set()
  private _interruptions: number = 0
  private _currentFilePath: string | null = null
  private _activeLanguage: string | null = null
  private sessionStartTime: number = Date.now()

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
      if (e.document.uri.scheme !== 'file') return
      this.recordActivity()
      this._currentFilePath = e.document.uri.fsPath
      this._activeLanguage = e.document.languageId
      this._filesEdited.add(e.document.uri.fsPath)
      this.trackFile(e.document.uri.fsPath, e.document.languageId)

      for (const change of e.contentChanges) {
        const added = change.text.split('\n').length - 1
        const removed = change.rangeLength
        if (added > 0) this._linesWritten += added
        if (removed > 0) {
          const deletedLines = Math.floor(removed / 80) + 1
          this._linesDeleted += Math.min(deletedLines, added + 1)
        }
        this._keystrokes += change.text.length + change.rangeLength
      }
    })

    const onDidSaveTextDocument = vscode.workspace.onDidSaveTextDocument((doc) => {
      if (doc.uri.scheme !== 'file') return
      this.recordActivity()
      this.activityEventRepository.create(this.currentSessionId!, 'file_save', doc.uri.fsPath)
    })

    const onDidChangeActiveTextEditor = vscode.window.onDidChangeActiveTextEditor((editor) => {
      if (editor && editor.document.uri.scheme === 'file') {
        this._currentFilePath = editor.document.uri.fsPath
        this._activeLanguage = editor.document.languageId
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
    this.sessionStartTime = Date.now()
    this.accumulatedSeconds = 0
    this.isIdle = false
    this._linesWritten = 0
    this._linesDeleted = 0
    this._keystrokes = 0
    this._filesEdited.clear()
    this._interruptions = 0
    this._currentFilePath = null
    this._activeLanguage = null
  }

  clearSession(): void {
    this.currentSessionId = null
    this.accumulatedSeconds = 0
  }

  private recordActivity(): void {
    const now = Date.now()
    const gap = now - this.lastActivityTime
    if (gap > 120000 && this.lastActivityTime !== now) {
      this._interruptions++
    }
    this.lastActivityTime = now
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

  getSessionElapsedMs(): number {
    if (!this.currentSessionId) return 0
    return Date.now() - this.sessionStartTime
  }

  get linesWritten(): number { return this._linesWritten }
  get linesDeleted(): number { return this._linesDeleted }
  get keystrokes(): number { return this._keystrokes }
  get filesEdited(): number { return this._filesEdited.size }
  get interruptions(): number { return this._interruptions }
  get currentFilePath(): string | null {
    const editor = vscode.window.activeTextEditor
    if (editor && editor.document.uri.scheme === 'file') {
      return editor.document.uri.fsPath
    }
    return this._currentFilePath
  }
  get activeLanguage(): string | null {
    const editor = vscode.window.activeTextEditor
    if (editor && editor.document.uri.scheme === 'file') {
      return editor.document.languageId
    }
    return this._activeLanguage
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
