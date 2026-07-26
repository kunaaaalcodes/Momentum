import { useStore } from '../store'
import { Clipboard, CheckCircle, XCircle, WarningCircle, TestTube, Code, Shield, Rocket, GitBranch } from '@phosphor-icons/react'

export function ProjectHealthCard() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { projectHealth } = data
  const ph = projectHealth

  const items = [
    { icon: Clipboard, label: 'Open Issues', value: `${ph.openIssues}`, color: '#FF453A' },
    { icon: WarningCircle, label: 'TODO Count', value: `${ph.todoCount}`, color: '#FF9F0A' },
    { icon: XCircle, label: 'FIXME Count', value: `${ph.fixmeCount}`, color: '#FF453A' },
    { icon: Shield, label: 'Build Status', value: ph.buildStatus, color: ph.buildStatus === 'Idle' ? '#8E8E93' : '#34C759' },
    { icon: TestTube, label: 'Tests Passing', value: ph.testsPassing, color: ph.testsPassing === 'N/A' ? '#8E8E93' : '#34C759' },
    { icon: Code, label: 'Coverage', value: ph.coverage !== null ? `${ph.coverage}%` : 'N/A', color: '#007AFF' },
    { icon: CheckCircle, label: 'Lint Status', value: ph.lintStatus, color: ph.lintStatus === 'N/A' ? '#8E8E93' : '#34C759' },
    { icon: GitBranch, label: 'CI Status', value: ph.ciStatus, color: '#BF5AF2' },
  ]

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <Shield size={14} className="text-apple-green" weight="fill" />
        <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">Project Health</h3>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="flex items-center justify-between py-1.5 px-2 rounded-lg bg-white/[0.02]">
              <div className="flex items-center gap-1.5">
                <Icon size={10} style={{ color: item.color }} />
                <span className="text-2xs text-apple-tertiary">{item.label}</span>
              </div>
              <span className="text-xs font-semibold" style={{ color: item.color }}>{item.value}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
