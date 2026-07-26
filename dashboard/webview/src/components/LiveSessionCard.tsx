import { useStore } from '../store'
import { useEffect, useState } from 'react'
import {
  Clock, FileText, Folder, GitBranch, Code, Pencil,
  Keyboard, Files, Monitor, XCircle, Target, MapPin,
  Lightning, Pulse
} from '@phosphor-icons/react'

function formatTimer(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

const statRows = [
  { key: 'currentFile', label: 'Current File', icon: FileText, format: (v: string | null) => v?.split(/[\\/]/).pop() ?? '—' },
  { key: 'currentFolder', label: 'Current Folder', icon: Folder, format: (v: string | null) => v ?? '—' },
  { key: 'activeWorkspace', label: 'Active Workspace', icon: GitBranch, format: (v: string | null) => v ?? '—' },
  { key: 'activeLanguage', label: 'Active Language', icon: Code, format: (v: string | null) => v ?? '—' },
  { key: 'activeEditor', label: 'Active Editor', icon: Monitor, format: (v: string | null) => v ?? '—' },
]

const metricRows = [
  { key: 'linesWritten', label: 'Lines Written', icon: Pencil },
  { key: 'linesDeleted', label: 'Lines Deleted', icon: XCircle },
  { key: 'keystrokes', label: 'Keystrokes', icon: Keyboard },
  { key: 'filesEdited', label: 'Files Edited', icon: Files },
  { key: 'interruptions', label: 'Interruptions', icon: Pulse },
]

function FlowGauge({ score }: { score: number }) {
  const color = score >= 90 ? '#34C759' : score >= 70 ? '#007AFF' : score >= 40 ? '#FF9F0A' : '#FF453A'
  const label = score >= 90 ? 'Deep Flow' : score >= 70 ? 'Focused' : score >= 40 ? 'Warming' : 'Distracted'

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-2xs font-medium text-apple-secondary tracking-wider uppercase">Flow Score</span>
        <span className="text-xs font-semibold" style={{ color }}>{label}</span>
      </div>
      <div className="relative h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${score}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-2xl font-bold tracking-tight" style={{ color }}>{score}</span>
    </div>
  )
}

export function LiveSessionCard() {
  const data = useStore((s) => s.data)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!data?.isTracking) return
    const interval = setInterval(() => setElapsed((p) => p + 1), 1000)
    return () => clearInterval(interval)
  }, [data?.isTracking])

  if (!data) return null

  const { liveSession, isTracking } = data
  const totalSeconds = liveSession.sessionTimer + elapsed

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Lightning size={14} className="text-apple-green" weight="fill" />
          <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">Live Session</h3>
        </div>
        {isTracking ? (
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-apple-green animate-pulse-dot" />
            <span className="text-2xs font-medium text-apple-green">Recording</span>
          </div>
        ) : (
          <span className="text-2xs font-medium text-apple-tertiary">Paused</span>
        )}
      </div>

      <div className="text-center py-3">
        <div className="text-4xl font-bold tracking-tighter tabular-nums">
          {formatTimer(totalSeconds)}
        </div>
        <p className="text-xs text-apple-secondary mt-1">{liveSession.currentGoal}</p>
        {liveSession.estimatedFinishTime && (
          <p className="text-2xs text-apple-tertiary mt-0.5">Est. finish: {liveSession.estimatedFinishTime}</p>
        )}
      </div>

      <div className="mb-4">
        <FlowGauge score={liveSession.flowScore} />
      </div>

      <div className="space-y-1.5 mb-4">
        {statRows.map((row) => {
          const Icon = row.icon
          const val = (liveSession as unknown as Record<string, unknown>)[row.key]
          return (
            <div key={row.key} className="flex items-center justify-between py-0.5">
              <div className="flex items-center gap-1.5">
                <Icon size={10} className="text-apple-tertiary" />
                <span className="text-xs text-apple-tertiary">{row.label}</span>
              </div>
              <span className="text-xs text-apple-text font-medium truncate max-w-[160px] text-right">
                {row.format(val as string | null)}
              </span>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/[0.04]">
        {metricRows.map((row) => {
          const Icon = row.icon
          const val = (liveSession as unknown as Record<string, unknown>)[row.key] as number
          return (
            <div key={row.key} className="text-center">
              <Icon size={12} className="mx-auto text-apple-tertiary mb-1" />
              <p className="text-sm font-semibold tracking-tight">{val}</p>
              <p className="text-2xs text-apple-tertiary">{row.label}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
