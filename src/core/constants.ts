export const EXTENSION_ID = 'devpulse'
export const EXTENSION_NAME = 'DevPulse'
export const EXTENSION_VERSION = '1.0.0'

export const CONFIG_KEYS = {
  IDLE_TIMEOUT_MINUTES: 'devpulse.idleTimeoutMinutes',
  ENABLED: 'devpulse.enabled',
  STATUS_BAR_ALIGNMENT: 'devpulse.statusBarAlignment',
  DATA_DIR: 'devpulse.dataDir',
  AUTO_START_TRACKING: 'devpulse.autoStartTracking',
  NOTIFICATIONS_ENABLED: 'devpulse.notificationsEnabled',
} as const

export const DEFAULT_IDLE_TIMEOUT_MINUTES = 5
export const STATUS_BAR_PRIORITY = 100
export const DB_FILE_NAME = 'devpulse.db'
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
  OPEN_DASHBOARD: 'devpulse.openDashboard',
  EXPORT_REPORT: 'devpulse.exportReport',
  START_SESSION: 'devpulse.startSession',
  STOP_SESSION: 'devpulse.stopSession',
  RESET_DATA: 'devpulse.resetData',
  TODAY_STATS: 'devpulse.todayStats',
} as const

export const WEBVIEW_VIEW_TYPE = 'devpulse.dashboard'

export const EXPORT_FORMATS = ['markdown', 'json', 'csv'] as const
export type ExportFormat = (typeof EXPORT_FORMATS)[number]

export const IDLE_CHECK_INTERVAL_MS = 10_000
export const STATUS_BAR_UPDATE_INTERVAL_MS = 5_000
export const GIT_UPDATE_INTERVAL_MS = 60_000
export const DASHBOARD_UPDATE_INTERVAL_MS = 30_000