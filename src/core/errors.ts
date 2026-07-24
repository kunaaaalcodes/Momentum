export class AppError extends Error {
  public readonly code: string
  public readonly details?: Record<string, unknown>

  constructor(code: string, message: string, details?: Record<string, unknown>) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.details = details
  }
}

export class DatabaseError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('DB_ERROR', message, details)
    this.name = 'DatabaseError'
  }
}

export class TrackerError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('TRACKER_ERROR', message, details)
    this.name = 'TrackerError'
  }
}

export class ConfigError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('CONFIG_ERROR', message, details)
    this.name = 'ConfigError'
  }
}

export class ExportError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('EXPORT_ERROR', message, details)
    this.name = 'ExportError'
  }
}