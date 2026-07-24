import type { SqlJsDatabase } from '../sqljs-types'
import { v4 as uuid } from 'uuid'
import { Project } from '../../types'
import { queryOneCamel, queryAllCamel, execute } from '../helpers'

interface ProjectRow {
  id: string
  name: string
  path: string
  created_at: string
  updated_at: string
}

export class ProjectRepository {
  constructor(private db: SqlJsDatabase) {}

  findById(id: string): Project | undefined {
    return queryOneCamel<Project>(this.db, 'SELECT * FROM projects WHERE id = ?', [id])
  }

  findByPath(path: string): Project | undefined {
    return queryOneCamel<Project>(this.db, 'SELECT * FROM projects WHERE path = ?', [path])
  }

  findAll(): Project[] {
    return queryAllCamel<Project>(this.db, 'SELECT * FROM projects ORDER BY updated_at DESC')
  }

  upsert(name: string, path: string): Project {
    const existing = this.findByPath(path)
    if (existing) {
      execute(this.db, 'UPDATE projects SET name = ?, updated_at = datetime("now") WHERE id = ?', [
        name,
        existing.id,
      ])
      return { ...existing, name, updatedAt: new Date().toISOString() }
    }

    const id = uuid()
    const now = new Date().toISOString()
    execute(
      this.db,
      'INSERT INTO projects (id, name, path, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      [id, name, path, now, now],
    )
    return { id, name, path, createdAt: now, updatedAt: now }
  }

  delete(id: string): void {
    execute(this.db, 'DELETE FROM projects WHERE id = ?', [id])
  }
}