import type { SqlJsDatabase } from '../sqljs-types'
import { v4 as uuid } from 'uuid'
import { Session } from '../../types'
import { queryOneCamel, queryAllCamel, execute } from '../helpers'

export class SessionRepository {
  constructor(private db: SqlJsDatabase) {}

  findById(id: string): Session | undefined {
    return queryOneCamel<Session>(this.db, 'SELECT * FROM sessions WHERE id = ?', [id])
  }

  findActive(): Session | undefined {
    return queryOneCamel<Session>(this.db, 'SELECT * FROM sessions WHERE is_active = 1 LIMIT 1')
  }

  findAll(limit = 50, offset = 0): Session[] {
    return queryAllCamel<Session>(
      this.db,
      'SELECT * FROM sessions ORDER BY start_time DESC LIMIT ? OFFSET ?',
      [limit, offset],
    )
  }

  findByProject(projectId: string, limit = 50): Session[] {
    return queryAllCamel<Session>(
      this.db,
      'SELECT * FROM sessions WHERE project_id = ? ORDER BY start_time DESC LIMIT ?',
      [projectId, limit],
    )
  }

  findByDateRange(start: string, end: string): Session[] {
    return queryAllCamel<Session>(
      this.db,
      'SELECT * FROM sessions WHERE start_time >= ? AND (end_time <= ? OR end_time IS NULL) ORDER BY start_time DESC',
      [start, end],
    )
  }

  create(projectId: string): Session {
    const id = uuid()
    const now = new Date().toISOString()
    execute(
      this.db,
      'INSERT INTO sessions (id, project_id, start_time, is_active, is_focus) VALUES (?, ?, ?, 1, 0)',
      [id, projectId, now],
    )
    return {
      id,
      projectId,
      startTime: now,
      endTime: null,
      activeSeconds: 0,
      isActive: true,
      isFocus: false,
    }
  }

  endSession(id: string, activeSeconds: number): void {
    const now = new Date().toISOString()
    execute(
      this.db,
      'UPDATE sessions SET end_time = ?, active_seconds = ?, is_active = 0 WHERE id = ?',
      [now, activeSeconds, id],
    )
  }

  updateActiveTime(id: string, activeSeconds: number): void {
    execute(this.db, 'UPDATE sessions SET active_seconds = ? WHERE id = ?', [activeSeconds, id])
  }

  setFocus(id: string, isFocus: boolean): void {
    execute(this.db, 'UPDATE sessions SET is_focus = ? WHERE id = ?', [isFocus ? 1 : 0, id])
  }
}