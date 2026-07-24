import type { SqlJsDatabase } from '../database/sqljs-types'
import { FileRepository } from '../database/repositories/FileRepository'
import { logger } from '../core/Logger'

export class FileTracker {
  private fileRepository: FileRepository
  private currentFile: string | null = null
  private fileTimeTracking: Map<string, { startTime: number; totalSeconds: number }> = new Map()

  constructor(private db: SqlJsDatabase) {
    this.fileRepository = new FileRepository(db)
  }

  trackFileOpen(sessionId: string, filePath: string, language: string | null): void {
    this.fileRepository.upsert(sessionId, filePath, language)
    this.currentFile = filePath

    if (!this.fileTimeTracking.has(filePath)) {
      this.fileTimeTracking.set(filePath, { startTime: Date.now(), totalSeconds: 0 })
    }
    logger.debug(`File tracked: ${filePath}`)
  }

  tickFileTime(currentSessionId: string): void {
    if (!this.currentFile) return
    const tracking = this.fileTimeTracking.get(this.currentFile)
    if (tracking) {
      const elapsed = Math.floor((Date.now() - tracking.startTime) / 1000)
      tracking.totalSeconds += elapsed
      tracking.startTime = Date.now()

      const fileActivity = this.fileRepository.findBySessionAndPath(
        currentSessionId,
        this.currentFile,
      )
      if (fileActivity) {
        this.fileRepository.updateTimeSpent(fileActivity.id, tracking.totalSeconds)
      }
    }
  }

  getCurrentFile(): string | null {
    return this.currentFile
  }

  dispose(): void {
    this.fileTimeTracking.clear()
  }
}