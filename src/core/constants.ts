export const EXTENSION_ID = 'momentum'
export const EXTENSION_NAME = 'Momentum'
export const EXTENSION_VERSION = '1.0.0'

export const CONFIG_KEYS = {
  IDLE_TIMEOUT_MINUTES: 'momentum.idleTimeoutMinutes',
  ENABLED: 'momentum.enabled',
  STATUS_BAR_ALIGNMENT: 'momentum.statusBarAlignment',
  DATA_DIR: 'momentum.dataDir',
  AUTO_START_TRACKING: 'momentum.autoStartTracking',
  NOTIFICATIONS_ENABLED: 'momentum.notificationsEnabled',
} as const

export const DEFAULT_IDLE_TIMEOUT_MINUTES = 5
export const STATUS_BAR_PRIORITY = 100
export const DB_FILE_NAME = 'momentum.db'
export const SCHEMA_VERSION = 1

export const EVENT_BUS_CHANNELS = {
  ACTIVITY_RECORDED: 'activity:recorded',
  SESSION_STARTED: 'session:started',
  SESSION_STOPPED: 'session:stopped',
  SESSION_PAUSED: 'session:paused',
  SESSION_RESUMED: 'session:resumed',
  IDLE_STARTED: 'idle:started',
  IDLE_ENDED: 'idle:ended',
  PROJECT_CHANGED: 'project:changed',
  FILE_CHANGED: 'file:changed',
  FILE_SAVED: 'file:saved',
  FOCUS_STARTED: 'focus:started',
  FOCUS_ENDED: 'focus:ended',
  GIT_UPDATED: 'git:updated',
  DASHBOARD_OPEN: 'dashboard:open',
  DASHBOARD_CLOSE: 'dashboard:close',
  DATA_RESET: 'data:reset',
  CONFIG_CHANGED: 'config:changed',
} as const

export const COMMANDS = {
  OPEN_DASHBOARD: 'momentum.openDashboard',
  EXPORT_REPORT: 'momentum.exportReport',
  START_SESSION: 'momentum.startSession',
  STOP_SESSION: 'momentum.stopSession',
  RESET_DATA: 'momentum.resetData',
  TODAY_STATS: 'momentum.todayStats',
} as const

export const WEBVIEW_VIEW_TYPE = 'momentum.dashboard'

export const EXPORT_FORMATS = ['markdown', 'json', 'csv'] as const
export type ExportFormat = (typeof EXPORT_FORMATS)[number]

export const IDLE_CHECK_INTERVAL_MS = 10_000
export const STATUS_BAR_UPDATE_INTERVAL_MS = 5_000
export const GIT_UPDATE_INTERVAL_MS = 60_000
export const DASHBOARD_UPDATE_INTERVAL_MS = 30_000