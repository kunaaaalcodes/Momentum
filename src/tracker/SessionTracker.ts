import * as vscode from 'vscode'
import type { SqlJsDatabase } from '../database/sqljs-types'
import { eventBus } from '../core/Events'
import { logger } from '../core/Logger'
import { EVENT_BUS_CHANNELS } from '../core/constants'
import { ProjectRepository } from '../database/repositories/ProjectRepository'
import { SessionRepository } from '../database/repositories/SessionRepository'
import { ActivityTracker } from './ActivityTracker'
import { TrackerError } from '../core/errors'
import { persistDatabase } from '../database/Database'

export class SessionTracker {
  private projectRepository: ProjectRepository
  private sessionRepository: SessionRepository
  private activityTracker: ActivityTracker
  private currentSessionId: string | null = null
  private currentProjectId: string | null = null
  private isTracking: boolean = false
  private persistInterval: ReturnType<typeof setInterval> | null = null

  constructor(
    private db: SqlJsDatabase,
    activityTracker: ActivityTracker,
  ) {
    this.projectRepository = new ProjectRepository(db)
    this.sessionRepository = new SessionRepository(db)
    this.activityTracker = activityTracker
  }

  activate(): void {
    const existingActive = this.sessionRepository.findActive()
    if (existingActive) {
      logger.info('Found existing active session, resuming', { sessionId: existingActive.id })
      this.currentSessionId = existingActive.id
      this.currentProjectId = existingActive.projectId
      this.activityTracker.setCurrentSession(existingActive.id)
      this.isTracking = true
    }

    eventBus.on(EVENT_BUS_CHANNELS.PROJECT_CHANGED, (payload) => {
      const { name, path } = payload as { name: string; path: string }
      this.handleProjectChange(name, path)
    })

    this.startPersistInterval()
    logger.info('SessionTracker activated')
  }

  private handleProjectChange(name: string, path: string): void {
    const project = this.projectRepository.upsert(name, path)
    this.currentProjectId = project.id

    if (this.currentSessionId) {
      this.endSession()
    }

    const session = this.sessionRepository.create(project.id)
    this.currentSessionId = session.id
    this.activityTracker.setCurrentSession(session.id)
    this.isTracking = true

    eventBus.emit(EVENT_BUS_CHANNELS.SESSION_STARTED, session)
    logger.debug(`Session started for project "${name}"`, { sessionId: session.id })
  }

  private endSession(): void {
    if (!this.currentSessionId) return

    const accumulated = this.activityTracker.flushAccumulatedTime()
    const session = this.sessionRepository.findById(this.currentSessionId)
    if (session) {
      const totalSeconds = session.activeSeconds + accumulated
      this.sessionRepository.endSession(this.currentSessionId, totalSeconds)
    }

    this.activityTracker.clearSession()
    eventBus.emit(EVENT_BUS_CHANNELS.SESSION_STOPPED, { sessionId: this.currentSessionId })
    logger.debug('Session ended', { sessionId: this.currentSessionId })
  }

  startSession(): void {
    if (!this.currentProjectId) {
      throw new TrackerError('No active project to start a session')
    }
    const session = this.sessionRepository.create(this.currentProjectId)
    this.currentSessionId = session.id
    this.activityTracker.setCurrentSession(session.id)
    this.isTracking = true
    eventBus.emit(EVENT_BUS_CHANNELS.SESSION_STARTED, session)
    logger.info('Manual session started', { sessionId: session.id })
  }

  stopSession(): void {
    if (!this.currentSessionId) return
    this.endSession()
    this.currentSessionId = null
    this.isTracking = false
    logger.info('Session stopped manually')
  }

  private startPersistInterval(): void {
    this.persistInterval = setInterval(() => {
      if (!this.currentSessionId) return
      const accumulated = this.activityTracker.flushAccumulatedTime()
      if (accumulated > 0) {
        const session = this.sessionRepository.findById(this.currentSessionId)
        if (session) {
          const totalSeconds = session.activeSeconds + accumulated
          this.sessionRepository.updateActiveTime(this.currentSessionId, totalSeconds)
        }
      }
      persistDatabase()
    }, 15000)
  }

  getCurrentSessionId(): string | null {
    return this.currentSessionId
  }

  getCurrentProjectId(): string | null {
    return this.currentProjectId
  }

  getIsTracking(): boolean {
    return this.isTracking
  }

  dispose(): void {
    if (this.currentSessionId) {
      this.endSession()
    }
    if (this.persistInterval) clearInterval(this.persistInterval)
  }
}