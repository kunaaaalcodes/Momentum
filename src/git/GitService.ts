import * as vscode from 'vscode'
import * as cp from 'child_process'
import { eventBus } from '../core/Events'
import { logger } from '../core/Logger'
import { EVENT_BUS_CHANNELS } from '../core/constants'
import { GitData } from '../types'

export class GitService {
  private currentRepo: string | null = null
  private currentBranch: string | null = null
  private commitCount: number = 0
  private lastCommitAt: string | null = null
  private updateInterval: ReturnType<typeof setInterval> | null = null

  activate(context: vscode.ExtensionContext): void {
    this.updateGitInfo()
    this.updateInterval = setInterval(() => this.updateGitInfo(), 60000)
    logger.info('GitService activated')
  }

  updateGitInfo(): void {
    const workspacePath = this.getWorkspacePath()
    if (!workspacePath) {
      this.currentRepo = null
      this.currentBranch = null
      this.commitCount = 0
      this.lastCommitAt = null
      return
    }

    const repo = this.getRepoName(workspacePath)
    const branch = this.getBranch(workspacePath)
    const commitCount = this.getCommitCount(workspacePath)
    const lastCommitAt = this.getLastCommitTime(workspacePath)

    this.currentRepo = repo
    this.currentBranch = branch
    this.commitCount = commitCount
    this.lastCommitAt = lastCommitAt

    eventBus.emit(EVENT_BUS_CHANNELS.GIT_UPDATED, this.getGitData())
  }

  private getWorkspacePath(): string | null {
    const folders = vscode.workspace.workspaceFolders
    return folders && folders.length > 0 ? folders[0].uri.fsPath : null
  }

  private execGit(args: string[], cwd: string): string | null {
    try {
      const result = cp.execFileSync('git', args, { cwd, encoding: 'utf-8', timeout: 5000 })
      return result.trim()
    } catch {
      return null
    }
  }

  private getRepoName(cwd: string): string | null {
    const url = this.execGit(['config', '--get', 'remote.origin.url'], cwd)
    if (url) {
      const match = url.match(/([^/]+)\.git$/)
      if (match) return match[1]
      const name = url.split('/').pop()?.replace('.git', '')
      if (name) return name
    }
    const folderName = cwd.split(/[\\/]/).pop() ?? null
    return folderName
  }

  private getBranch(cwd: string): string | null {
    return this.execGit(['rev-parse', '--abbrev-ref', 'HEAD'], cwd)
  }

  private getCommitCount(cwd: string): number {
    const count = this.execGit(['rev-list', '--count', 'HEAD'], cwd)
    return count ? parseInt(count, 10) : 0
  }

  private getLastCommitTime(cwd: string): string | null {
    return this.execGit(['log', '-1', '--format=%cI'], cwd)
  }

  getGitData(): GitData {
    return {
      repository: this.currentRepo,
      branch: this.currentBranch,
      commitCount: this.commitCount,
      lastCommitAt: this.lastCommitAt,
    }
  }

  dispose(): void {
    if (this.updateInterval) clearInterval(this.updateInterval)
  }
}