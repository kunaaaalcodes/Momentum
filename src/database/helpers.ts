import type { SqlJsDatabase } from './sqljs-types'

export function queryOne<T>(db: SqlJsDatabase, sql: string, params?: unknown[]): T | undefined {
  const stmt = db.prepare(sql)
  if (params) stmt.bind(params)
  const result = stmt.step() ? (stmt.getAsObject() as unknown as T) : undefined
  stmt.free()
  return result
}

export function queryAll<T>(db: SqlJsDatabase, sql: string, params?: unknown[]): T[] {
  const stmt = db.prepare(sql)
  if (params) stmt.bind(params)
  const results: T[] = []
  while (stmt.step()) {
    results.push(stmt.getAsObject() as unknown as T)
  }
  stmt.free()
  return results
}

export function execute(db: SqlJsDatabase, sql: string, params?: unknown[]): void {
  const stmt = db.prepare(sql)
  if (params) stmt.bind(params)
  stmt.step()
  stmt.free()
}

export function toCamelCase(row: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(row)) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
    if (camelKey.startsWith('is') && camelKey.length > 2 && camelKey[2] === camelKey[2]?.toUpperCase()) {
      result[camelKey] = value === 1 || value === true
    } else {
      result[camelKey] = value
    }
  }
  return result
}

export function queryOneCamel<T>(db: SqlJsDatabase, sql: string, params?: unknown[]): T | undefined {
  const result = queryOne<Record<string, unknown>>(db, sql, params)
  return result ? (toCamelCase(result) as unknown as T) : undefined
}

export function queryAllCamel<T>(db: SqlJsDatabase, sql: string, params?: unknown[]): T[] {
  const results = queryAll<Record<string, unknown>>(db, sql, params)
  return results.map((r) => toCamelCase(r) as unknown as T)
}