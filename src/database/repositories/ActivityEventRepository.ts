import type { SqlJsDatabase } from '../sqljs-types'
import { v4 as uuid } from 'uuid'
import { ActivityEvent, ActivityEventType } from '../../types'
import { queryAllCamel, execute } from '../helpers'

export class ActivityEventRepository {
  constructor(private db: SqlJsDatabase) {}

  create(sessionId: string, type: ActivityEventType, metadata?: string): ActivityEvent {
    const id = uuid()
    const now = new Date().toISOString()
    execute(
      this.db,
      'INSERT INTO activity_events (id, session_id, type, timestamp, metadata) VALUES (?, ?, ?, ?, ?)',
      [id, sessionId, type, now, metadata ?? null],
    )
    return { id, sessionId, type, timestamp: now, metadata: metadata ?? null }
  }

  findBySession(sessionId: string): ActivityEvent[] {
    return queryAllCamel<ActivityEvent>(
      this.db,
      'SELECT * FROM activity_events WHERE session_id = ? ORDER BY timestamp ASC',
      [sessionId],
    )
  }

  findByDateRange(start: string, end: string): ActivityEvent[] {
    return queryAllCamel<ActivityEvent>(
      this.db,
      'SELECT * FROM activity_events WHERE timestamp >= ? AND timestamp <= ? ORDER BY timestamp ASC',
      [start, end],
    )
  }
}