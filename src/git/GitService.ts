import * as vscode from 'vscode'
import * as cp from 'child_process'
import { eventBus } from '../core/Events'
import { logger } from '../core/Logger'
import { EVENT_BUS_CHANNELS } from '../core/constants'
import { GitDetailData } from '../types'

export class GitService {
  private currentRepo: string | null = null
  private currentBranch: string | null = null
  private commitCount: number = 0
  private lastCommitAt: string | null = null
  private modifiedFiles: number = 0
  private untrackedFiles: number = 0
  private mergeConflicts: number = 0
  private remoteStatus: string | null = null
  private latestCommitMessage: string | null = null
  private commitsToday: number = 0
  private filesChanged: number = 0
  private branchesCreated: number = 0
  private gitUser: string | null = null
  private updateInterval: ReturnType<typeof setInterval> | null = null

  activate(context: vscode.ExtensionContext): void {
    this.updateGitInfo()
    this.updateInterval = setInterval(() => this.updateGitInfo(), 60000)
    logger.info('GitService activated')
  }

  updateGitInfo(): void {
    const workspacePath = this.getWorkspacePath()
    if (!workspacePath) {
      this.resetData()
      return
    }

    this.currentRepo = this.getRepoName(workspacePath)
    this.currentBranch = this.getBranch(workspacePath)
    this.commitCount = this.getCommitCount(workspacePath)
    this.lastCommitAt = this.getLastCommitTime(workspacePath)
    this.modifiedFiles = this.getModifiedFilesCount(workspacePath)
    this.untrackedFiles = this.getUntrackedFilesCount(workspacePath)
    this.mergeConflicts = this.getMergeConflicts(workspacePath)
    this.remoteStatus = this.getRemoteStatus(workspacePath)
    this.latestCommitMessage = this.getLatestCommitMessage(workspacePath)
    this.commitsToday = this.getCommitsToday(workspacePath)
    this.filesChanged = this.modifiedFiles + this.untrackedFiles
    this.branchesCreated = this.getBranchCount(workspacePath)
    this.gitUser = this.getGitUser(workspacePath)

    eventBus.emit(EVENT_BUS_CHANNELS.GIT_UPDATED, this.getGitData())
  }

  private resetData(): void {
    this.currentRepo = null
    this.currentBranch = null
    this.commitCount = 0
    this.lastCommitAt = null
    this.modifiedFiles = 0
    this.untrackedFiles = 0
    this.mergeConflicts = 0
    this.remoteStatus = null
    this.latestCommitMessage = null
    this.commitsToday = 0
    this.filesChanged = 0
    this.branchesCreated = 0
    this.gitUser = null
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

  private getModifiedFilesCount(cwd: string): number {
    const output = this.execGit(['status', '--porcelain'], cwd)
    if (!output) return 0
    const lines = output.split('\n').filter(l => l.startsWith(' M') || l.startsWith('M '))
    return lines.length
  }

  private getUntrackedFilesCount(cwd: string): number {
    const output = this.execGit(['status', '--porcelain'], cwd)
    if (!output) return 0
    const lines = output.split('\n').filter(l => l.startsWith('??'))
    return lines.length
  }

  private getMergeConflicts(cwd: string): number {
    const output = this.execGit(['diff', '--name-only', '--diff-filter=U'], cwd)
    if (!output) return 0
    return output.split('\n').filter(l => l.trim()).length
  }

  private getRemoteStatus(cwd: string): string | null {
    const ahead = this.execGit(['rev-list', '--count', 'HEAD', '--not', '--remotes'], cwd)
    const behind = this.execGit(['rev-list', '--count', '--remotes', '--not', 'HEAD'], cwd)
    const aheadNum = ahead ? parseInt(ahead, 10) : 0
    const behindNum = behind ? parseInt(behind, 10) : 0
    if (aheadNum > 0 && behindNum > 0) return `${aheadNum} ahead, ${behindNum} behind`
    if (aheadNum > 0) return `${aheadNum} ahead`
    if (behindNum > 0) return `${behindNum} behind`
    return 'Up to date'
  }

  private getLatestCommitMessage(cwd: string): string | null {
    return this.execGit(['log', '-1', '--format=%s'], cwd)
  }

  private getCommitsToday(cwd: string): number {
    const today = new Date().toISOString().split('T')[0]
    const output = this.execGit(['log', `--since=${today}T00:00:00`, '--until=${today}T23:59:59', '--oneline'], cwd)
    if (!output) return 0
    return output.split('\n').filter(l => l.trim()).length
  }

  private getBranchCount(cwd: string): number {
    const output = this.execGit(['branch', '--list'], cwd)
    if (!output) return 0
    return output.split('\n').filter(l => l.trim()).length
  }

  private getGitUser(cwd: string): string | null {
    const name = this.execGit(['config', 'user.name'], cwd)
    const email = this.execGit(['config', 'user.email'], cwd)
    if (name && email) return `${name} <${email}>`
    return name || null
  }

  getGitData(): GitDetailData {
    const totalChanged = this.modifiedFiles + this.untrackedFiles
    const health = this.mergeConflicts > 0 ? 'Needs Attention' 
      : totalChanged > 20 ? 'Dirty' 
      : totalChanged > 0 ? 'Modified' 
      : 'Healthy'

    return {
      repository: this.currentRepo,
      branch: this.currentBranch,
      commitCount: this.commitCount,
      lastCommitAt: this.lastCommitAt,
      modifiedFiles: this.modifiedFiles,
      untrackedFiles: this.untrackedFiles,
      mergeConflicts: this.mergeConflicts,
      remoteStatus: this.remoteStatus,
      latestCommitMessage: this.latestCommitMessage,
      repositoryHealth: health,
      commitsToday: this.commitsToday,
      filesChanged: totalChanged,
      branchesCreated: this.branchesCreated,
      gitUser: this.gitUser,
    }
  }

  dispose(): void {
    if (this.updateInterval) clearInterval(this.updateInterval)
  }
}
