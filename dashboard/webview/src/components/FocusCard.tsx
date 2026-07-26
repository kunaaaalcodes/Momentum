import { useStore } from '../store'
import { Brain, Target, Timer, ArrowsIn, Power, Coffee, Trophy, Lightning } from '@phosphor-icons/react'

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

export function FocusCard() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { focusMetrics, averageSessionSeconds, longestSessionSeconds } = data
  const f = focusMetrics

  const items = [
    { icon: Brain, label: 'Deep Work', value: `${f.deepWorkMinutes}m`, color: '#34C759' },
    { icon: Power, label: 'Distractions', value: `${f.distractions}`, color: '#FF453A' },
    { icon: Timer, label: 'Idle Time', value: `${f.idleTime}m`, color: '#FF9F0A' },
    { icon: ArrowsIn, label: 'Context Switches', value: `${f.contextSwitching}`, color: '#007AFF' },
  ]

  const bottomItems = [
    { icon: Coffee, label: 'Breaks', value: `${f.breaks}` },
    { icon: Trophy, label: 'Longest Session', value: formatDuration(longestSessionSeconds) },
    { icon: Target, label: 'Avg Session', value: formatDuration(averageSessionSeconds) },
    { icon: Lightning, label: 'Current Streak', value: `${f.currentStreak}d` },
  ]

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target size={14} className="text-apple-purple" weight="fill" />
          <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">Focus</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold tracking-tight" style={{
            color: f.focusScore >= 80 ? '#34C759' : f.focusScore >= 50 ? '#FF9F0A' : '#FF453A'
          }}>
            {f.flowState}
          </span>
          <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{
                width: `${f.focusScore}%`,
                backgroundColor: f.focusScore >= 80 ? '#34C759' : f.focusScore >= 50 ? '#FF9F0A' : '#FF453A',
              }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="bg-white/[0.03] rounded-xl p-3">
              <div className="flex items-center gap-2 mb-1">
                <Icon size={12} style={{ color: item.color }} />
                <span className="text-2xs text-apple-tertiary">{item.label}</span>
              </div>
              <p className="text-lg font-bold tracking-tight" style={{ color: item.color }}>{item.value}</p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-4 gap-2 pt-3 border-t border-white/[0.04]">
        {bottomItems.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="text-center">
              <Icon size={11} className="mx-auto text-apple-tertiary mb-1" />
              <p className="text-xs font-semibold">{item.value}</p>
              <p className="text-2xs text-apple-tertiary">{item.label}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
