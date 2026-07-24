import type { SqlJsDatabase } from '../database/sqljs-types'
import { eventBus } from '../core/Events'
import { logger } from '../core/Logger'
import { EVENT_BUS_CHANNELS } from '../core/constants'

export class IdleTracker {
  private isIdle: boolean = false

  constructor(private db: SqlJsDatabase) {}

  activate(): void {
    eventBus.on(EVENT_BUS_CHANNELS.IDLE_STARTED, () => {
      this.isIdle = true
    })

    eventBus.on(EVENT_BUS_CHANNELS.IDLE_ENDED, () => {
      this.isIdle = false
    })

    logger.info('IdleTracker activated')
  }

  getIsIdle(): boolean {
    return this.isIdle
  }
}