import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import initSqlJs, { SqlJsStatic } from 'sql.js'
import type { SqlJsDatabase } from '../../database/sqljs-types'
import { AnalyticsService } from '../AnalyticsService'

describe('AnalyticsService', () => {
  let SQL: SqlJsStatic
  let db: SqlJsDatabase
  let analytics: AnalyticsService

  beforeEach(async () => {
    SQL = await initSqlJs()
    db = new SQL.Database()
    db.run(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, path TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY, project_id TEXT NOT NULL, start_time TEXT NOT NULL DEFAULT (datetime('now')),
        end_time TEXT, active_seconds INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1, is_focus INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS file_activities (
        id TEXT PRIMARY KEY, session_id TEXT NOT NULL, file_path TEXT NOT NULL, language TEXT,
        time_spent_seconds INTEGER NOT NULL DEFAULT 0, open_count INTEGER NOT NULL DEFAULT 0, last_edited_at TEXT,
        FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS focus_sessions (
        id TEXT PRIMARY KEY, session_id TEXT NOT NULL, start_time TEXT NOT NULL DEFAULT (datetime('now')),
        end_time TEXT, duration_seconds INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );
    `)
    analytics = new AnalyticsService(db)
  })

  afterEach(() => {
    db.close()
  })

  it('should return empty today stats with no data', () => {
    const stats = analytics.getTodayStats()
    expect(stats.totalActiveSeconds).toBe(0)
    expect(stats.sessionCount).toBe(0)
  })

  it('should return today stats with sessions', () => {
    const now = new Date().toISOString()
    db.run("INSERT INTO projects (id, name, path) VALUES ('p1', 'test', '/test')")
    db.run(
      `INSERT INTO sessions (id, project_id, start_time, active_seconds, is_active) VALUES ('s1', 'p1', '${now}', 1800, 0)`,
    )
    db.run(
      `INSERT INTO sessions (id, project_id, start_time, active_seconds, is_active) VALUES ('s2', 'p1', '${now}', 900, 0)`,
    )

    const stats = analytics.getTodayStats()
    expect(stats.totalActiveSeconds).toBe(2700)
    expect(stats.sessionCount).toBe(2)
  })

  it('should return weekly stats', () => {
    const now = new Date().toISOString()
    db.run("INSERT INTO projects (id, name, path) VALUES ('p1', 'test', '/test')")
    db.run(
      `INSERT INTO sessions (id, project_id, start_time, active_seconds, is_active) VALUES ('s1', 'p1', '${now}', 3600, 0)`,
    )

    const stats = analytics.getWeeklyStats()
    expect(stats.totalActiveSeconds).toBeGreaterThan(0)
    expect(stats.dailyStats.length).toBe(7)
  })

  it('should return empty language stats with no data', () => {
    const langs = analytics.getLanguageStats()
    expect(langs).toEqual([])
  })

  it('should return empty project stats with no data', () => {
    const projects = analytics.getProjectStats()
    expect(projects).toEqual([])
  })
})