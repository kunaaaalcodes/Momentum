import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import initSqlJs, { SqlJsStatic } from 'sql.js'
import type { SqlJsDatabase } from '../sqljs-types'
import { SessionRepository } from '../repositories/SessionRepository'

describe('SessionRepository', () => {
  let SQL: SqlJsStatic
  let db: SqlJsDatabase
  let repo: SessionRepository

  beforeEach(async () => {
    SQL = await initSqlJs()
    db = new SQL.Database()
    db.run(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        path TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        start_time TEXT NOT NULL DEFAULT (datetime('now')),
        end_time TEXT,
        active_seconds INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        is_focus INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      )
    `)
    db.run("INSERT INTO projects (id, name, path) VALUES ('p1', 'test', '/test')")
    repo = new SessionRepository(db)
  })

  afterEach(() => {
    db.close()
  })

  it('should create a new session', () => {
    const session = repo.create('p1')
    expect(session.projectId).toBe('p1')
    expect(session.isActive).toBe(true)
    expect(session.activeSeconds).toBe(0)
  })

  it('should find active session', () => {
    repo.create('p1')
    const active = repo.findActive()
    expect(active).toBeDefined()
    expect(active!.isActive).toBe(true)
  })

  it('should end a session', () => {
    const session = repo.create('p1')
    repo.endSession(session.id, 3600)
    const ended = repo.findById(session.id)
    expect(ended!.isActive).toBe(false)
    expect(ended!.activeSeconds).toBe(3600)
    expect(ended!.endTime).toBeDefined()
  })

  it('should update active time', () => {
    const session = repo.create('p1')
    repo.updateActiveTime(session.id, 120)
    const updated = repo.findById(session.id)
    expect(updated!.activeSeconds).toBe(120)
  })

  it('should find sessions by project', () => {
    repo.create('p1')
    repo.create('p1')
    const sessions = repo.findByProject('p1')
    expect(sessions).toHaveLength(2)
  })
})