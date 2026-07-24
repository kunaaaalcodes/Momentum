import * as vscode from 'vscode'
import { eventBus } from '../core/Events'
import { logger } from '../core/Logger'
import { EVENT_BUS_CHANNELS } from '../core/constants'

export class WorkspaceTracker {
  private currentWorkspaceName: string | null = null
  private currentWorkspacePath: string | null = null

  activate(context: vscode.ExtensionContext): void {
    this.detectWorkspace()

    const onDidChangeWorkspaceFolders = vscode.workspace.onDidChangeWorkspaceFolders(() => {
      this.detectWorkspace()
    })

    context.subscriptions.push(onDidChangeWorkspaceFolders)
    logger.info('WorkspaceTracker activated')
  }

  private detectWorkspace(): void {
    const folders = vscode.workspace.workspaceFolders
    if (folders && folders.length > 0) {
      const folder = folders[0]
      const name = folder.name
      const path = folder.uri.fsPath

      if (name !== this.currentWorkspaceName) {
        this.currentWorkspaceName = name
        this.currentWorkspacePath = path
        eventBus.emit(EVENT_BUS_CHANNELS.PROJECT_CHANGED, { name, path })
        logger.debug('Workspace detected', { name, path })
      }
    } else {
      if (this.currentWorkspaceName) {
        this.currentWorkspaceName = null
        this.currentWorkspacePath = null
        logger.debug('No workspace open')
      }
    }
  }

  getCurrentWorkspace(): { name: string | null; path: string | null } {
    return {
      name: this.currentWorkspaceName,
      path: this.currentWorkspacePath,
    }
  }
}