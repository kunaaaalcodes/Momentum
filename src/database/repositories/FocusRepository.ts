import type { SqlJsDatabase } from '../sqljs-types'
import { v4 as uuid } from 'uuid'
import { FocusSession } from '../../types'
import { queryOneCamel, queryAllCamel, execute } from '../helpers'

export class FocusRepository {
  constructor(private db: SqlJsDatabase) {}

  findActive(): FocusSession | undefined {
    return queryOneCamel<FocusSession>(
      this.db,
      'SELECT * FROM focus_sessions WHERE end_time IS NULL LIMIT 1',
    )
  }

  findBySession(sessionId: string): FocusSession[] {
    return queryAllCamel<FocusSession>(
      this.db,
      'SELECT * FROM focus_sessions WHERE session_id = ? ORDER BY start_time DESC',
      [sessionId],
    )
  }

  create(sessionId: string): FocusSession {
    const id = uuid()
    const now = new Date().toISOString()
    execute(this.db, 'INSERT INTO focus_sessions (id, session_id, start_time) VALUES (?, ?, ?)', [
      id,
      sessionId,
      now,
    ])
    return { id, sessionId, startTime: now, endTime: null, durationSeconds: 0 }
  }

  endFocus(id: string): void {
    execute(
      this.db,
      `UPDATE focus_sessions SET end_time = datetime('now'), 
       duration_seconds = ROUND((julianday(datetime('now')) - julianday(start_time)) * 86400) 
       WHERE id = ?`,
      [id],
    )
  }
}