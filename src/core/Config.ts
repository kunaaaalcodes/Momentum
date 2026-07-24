import * as vscode from 'vscode'
import { z } from 'zod'
import { CONFIG_KEYS, DEFAULT_IDLE_TIMEOUT_MINUTES } from './constants'
import { logger } from './Logger'

const configSchema = z.object({
  idleTimeoutMinutes: z.number().min(1).max(60).default(DEFAULT_IDLE_TIMEOUT_MINUTES),
  enabled: z.boolean().default(true),
  statusBarAlignment: z.enum(['left', 'right']).default('left'),
  dataDir: z.string().default(''),
  autoStartTracking: z.boolean().default(true),
  notificationsEnabled: z.boolean().default(true),
})

type ConfigSchema = z.infer<typeof configSchema>

class ConfigManager {
  private config: ConfigSchema

  constructor() {
    this.config = this.loadConfig()
  }

  private loadConfig(): ConfigSchema {
    const vsConfig = vscode.workspace.getConfiguration('devpulse')
    const raw = {
      idleTimeoutMinutes: vsConfig.get<number>(CONFIG_KEYS.IDLE_TIMEOUT_MINUTES, DEFAULT_IDLE_TIMEOUT_MINUTES),
      enabled: vsConfig.get<boolean>(CONFIG_KEYS.ENABLED, true),
      statusBarAlignment: vsConfig.get<'left' | 'right'>(CONFIG_KEYS.STATUS_BAR_ALIGNMENT, 'left'),
      dataDir: vsConfig.get<string>(CONFIG_KEYS.DATA_DIR, ''),
      autoStartTracking: vsConfig.get<boolean>(CONFIG_KEYS.AUTO_START_TRACKING, true),
      notificationsEnabled: vsConfig.get<boolean>(CONFIG_KEYS.NOTIFICATIONS_ENABLED, true),
    }

    const result = configSchema.safeParse(raw)
    if (!result.success) {
      logger.warn('Config validation failed, using defaults', result.error.issues)
      return configSchema.parse({})
    }
    return result.data
  }

  get<K extends keyof ConfigSchema>(key: K): ConfigSchema[K] {
    return this.config[key]
  }

  reload(): void {
    this.config = this.loadConfig()
    logger.debug('Config reloaded', this.config)
  }

  onDidChange(listener: () => void): vscode.Disposable {
    return vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('devpulse')) {
        this.reload()
        listener()
      }
    })
  }
}

export const configManager = new ConfigManager()