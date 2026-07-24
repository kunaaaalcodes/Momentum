import * as path from 'path'
import * as fs from 'fs'
import initSqlJs, { SqlJsStatic } from 'sql.js'
import type { SqlJsDatabase } from './sqljs-types'
import { logger } from '../core/Logger'
import { DatabaseError } from '../core/errors'
import { DB_FILE_NAME } from '../core/constants'

let dbInstance: SqlJsDatabase | null = null
let dbPath: string = ''
let SQL: SqlJsStatic | null = null

export async function initDatabase(storagePath: string): Promise<SqlJsDatabase> {
  if (dbInstance) return dbInstance

  fs.mkdirSync(storagePath, { recursive: true })
  dbPath = path.join(storagePath, DB_FILE_NAME)

  if (!SQL) {
    SQL = await initSqlJs({
      locateFile: (file: string) => path.join(__dirname, file),
    })
  }

  logger.info(`Initializing database at ${dbPath}`)

  try {
    if (fs.existsSync(dbPath)) {
      const buffer = fs.readFileSync(dbPath)
      dbInstance = new SQL.Database(buffer)
      logger.info('Database loaded from disk')
    } else {
      dbInstance = new SQL.Database()
      runMigrations(dbInstance)
      persistDatabase()
      logger.info('New database created')
    }

    dbInstance.run('PRAGMA foreign_keys = ON')

    return dbInstance
  } catch (error) {
    throw new DatabaseError('Failed to open database', { path: dbPath, error: String(error) })
  }
}

function runMigrations(db: SqlJsDatabase): void {
  const schemaPath = path.join(__dirname, 'schema.sql')
  if (!fs.existsSync(schemaPath)) {
    throw new DatabaseError(`Schema file not found at ${schemaPath}`)
  }
  const schema = fs.readFileSync(schemaPath, 'utf-8')
  db.run(schema)
  logger.info('Database schema initialized')
}

export function persistDatabase(): void {
  if (!dbInstance || !dbPath) return
  try {
    const data = dbInstance.export()
    const buffer = Buffer.from(data)
    fs.writeFileSync(dbPath, buffer)
  } catch (error) {
    logger.error('Failed to persist database', error)
  }
}

export function closeDatabase(): void {
  if (dbInstance) {
    persistDatabase()
    dbInstance.close()
    dbInstance = null
    logger.info('Database closed')
  }
}

export function resetDatabase(storagePath: string): void {
  closeDatabase()
  dbPath = path.join(storagePath, DB_FILE_NAME)
  try {
    fs.unlinkSync(dbPath)
    logger.info('Database file deleted')
  } catch {
    logger.warn('Database file not found for deletion')
  }
}

export function getDb(): SqlJsDatabase {
  if (!dbInstance) throw new DatabaseError('Database not initialized')
  return dbInstance
}