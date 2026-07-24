import type { SqlJsDatabase } from '../sqljs-types'
import { v4 as uuid } from 'uuid'
import { FileActivity } from '../../types'
import { queryOneCamel, queryAllCamel, execute } from '../helpers'

export class FileRepository {
  constructor(private db: SqlJsDatabase) {}

  findBySessionAndPath(sessionId: string, filePath: string): FileActivity | undefined {
    return queryOneCamel<FileActivity>(
      this.db,
      'SELECT * FROM file_activities WHERE session_id = ? AND file_path = ?',
      [sessionId, filePath],
    )
  }

  findBySession(sessionId: string): FileActivity[] {
    return queryAllCamel<FileActivity>(
      this.db,
      'SELECT * FROM file_activities WHERE session_id = ? ORDER BY time_spent_seconds DESC',
      [sessionId],
    )
  }

  upsert(sessionId: string, filePath: string, language: string | null): FileActivity {
    const existing = this.findBySessionAndPath(sessionId, filePath)
    if (existing) {
      execute(
        this.db,
        'UPDATE file_activities SET open_count = open_count + 1, last_edited_at = datetime("now") WHERE id = ?',
        [existing.id],
      )
      return {
        ...existing,
        openCount: existing.openCount + 1,
        lastEditedAt: new Date().toISOString(),
      }
    }

    const id = uuid()
    const now = new Date().toISOString()
    execute(
      this.db,
      'INSERT INTO file_activities (id, session_id, file_path, language, open_count, last_edited_at) VALUES (?, ?, ?, ?, 1, ?)',
      [id, sessionId, filePath, language, now],
    )
    return {
      id,
      sessionId,
      filePath,
      language,
      timeSpentSeconds: 0,
      openCount: 1,
      lastEditedAt: now,
    }
  }

  updateTimeSpent(id: string, seconds: number): void {
    execute(this.db, 'UPDATE file_activities SET time_spent_seconds = ? WHERE id = ?', [
      seconds,
      id,
    ])
  }
}