import type { SqlValue, BindParams, ParamsObject } from 'sql.js'

export interface SqlJsStatement {
  bind(params?: BindParams): boolean
  step(): boolean
  getAsObject(params?: BindParams): ParamsObject
  getColumnNames(): string[]
  free(): boolean
  reset(): void
}

export interface SqlJsDatabase {
  prepare(sql: string, params?: BindParams): SqlJsStatement
  run(sql: string, params?: BindParams): SqlJsDatabase
  exec(sql: string, params?: BindParams): { columns: string[]; values: SqlValue[][] }[]
  close(): void
  export(): Uint8Array
  getRowsModified(): number
}