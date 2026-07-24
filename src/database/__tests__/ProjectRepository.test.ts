import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import initSqlJs, { SqlJsStatic } from 'sql.js'
import type { SqlJsDatabase } from '../sqljs-types'
import { ProjectRepository } from '../repositories/ProjectRepository'

describe('ProjectRepository', () => {
  let SQL: SqlJsStatic
  let db: SqlJsDatabase
  let repo: ProjectRepository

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
      )
    `)
    repo = new ProjectRepository(db)
  })

  afterEach(() => {
    db.close()
  })

  it('should create a new project', () => {
    const project = repo.upsert('test-project', '/path/to/project')
    expect(project.name).toBe('test-project')
    expect(project.path).toBe('/path/to/project')
    expect(project.id).toBeDefined()
  })

  it('should find by path', () => {
    repo.upsert('test-project', '/path/to/project')
    const found = repo.findByPath('/path/to/project')
    expect(found).toBeDefined()
    expect(found!.name).toBe('test-project')
  })

  it('should return undefined for missing path', () => {
    const found = repo.findByPath('/nonexistent')
    expect(found).toBeUndefined()
  })

  it('should update existing project', () => {
    repo.upsert('old-name', '/path/to/project')
    repo.upsert('new-name', '/path/to/project')
    const found = repo.findByPath('/path/to/project')
    expect(found!.name).toBe('new-name')
  })

  it('should find all projects', () => {
    repo.upsert('project-a', '/path/a')
    repo.upsert('project-b', '/path/b')
    const all = repo.findAll()
    expect(all).toHaveLength(2)
  })
})