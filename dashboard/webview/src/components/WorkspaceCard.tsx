import { useStore } from '../store'
import {
  Folder, GitBranch, File, Files, WarningCircle,
  GitMerge, Globe, Monitor, Package, Cpu,
  Database, DeviceTablet, User, HardDrive
} from '@phosphor-icons/react'

export function WorkspaceCard() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { workspaceInfo } = data
  const w = workspaceInfo

  const items = [
    { icon: Folder, label: 'Project Name', value: w.projectName },
    { icon: GitBranch, label: 'Current Branch', value: w.currentBranch },
    { icon: GitMerge, label: 'Repository Status', value: w.repositoryStatus, color: w.repositoryStatus === 'Clean' ? '#34C759' : w.repositoryStatus === 'Modified' ? '#FF9F0A' : '#FF453A' },
    { icon: File, label: 'Modified Files', value: `${w.modifiedFiles}` },
    { icon: Files, label: 'Untracked Files', value: `${w.untrackedFiles}` },
    { icon: WarningCircle, label: 'Merge Conflicts', value: `${w.mergeConflicts}`, color: w.mergeConflicts > 0 ? '#FF453A' : undefined },
    { icon: Globe, label: 'Remote Status', value: w.remoteStatus },
    { icon: Monitor, label: 'VS Code Workspace', value: w.vsCodeWorkspace },
    { icon: Package, label: 'Package Manager', value: w.packageManager },
    { icon: Cpu, label: 'Node Version', value: w.nodeVersion },
    { icon: Database, label: 'Operating System', value: w.operatingSystem },
    { icon: User, label: 'Git User', value: w.gitUser },
  ]

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <Folder size={14} className="text-apple-blue" weight="fill" />
        <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">Current Workspace</h3>
      </div>

      <div className="grid grid-cols-1 gap-1">
        {items.map((item) => {
          const Icon = item.icon
          const display = item.value ?? '—'
          return (
            <div key={item.label} className="flex items-center justify-between py-0.5">
              <div className="flex items-center gap-1.5">
                <Icon size={10} className="text-apple-tertiary" />
                <span className="text-xs text-apple-tertiary">{item.label}</span>
              </div>
              <span
                className="text-xs font-medium truncate max-w-[180px] text-right"
                style={item.color ? { color: item.color } : undefined}
              >
                {display}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
