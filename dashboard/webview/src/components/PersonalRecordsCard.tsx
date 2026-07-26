import { useStore } from '../store'
import { Clock, Waveform, Calendar, Flame, GitCommit, Files, Target, Star } from '@phosphor-icons/react'

const iconMap: Record<string, typeof Clock> = {
  clock: Clock,
  waveform: Waveform,
  calendar: Calendar,
  flame: Flame,
  'git-commit': GitCommit,
  files: Files,
  target: Target,
}

export function PersonalRecordsCard() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { personalRecords } = data

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <Star size={14} className="text-apple-yellow" weight="fill" />
        <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">Personal Records</h3>
      </div>

      <div className="space-y-2">
        {personalRecords.map((record, i) => {
          const Icon = iconMap[record.icon] || Star
          const colors = ['#34C759', '#007AFF', '#FF9F0A', '#BF5AF2', '#FF453A', '#5AC8FA', '#FFD60A']

          return (
            <div key={i} className="flex items-center justify-between py-1.5 px-2 rounded-xl hover:bg-white/[0.02] transition-colors">
              <div className="flex items-center gap-2">
                <Icon size={11} style={{ color: colors[i % colors.length] }} />
                <span className="text-xs text-apple-text">{record.title}</span>
              </div>
              <span className="text-xs font-semibold tracking-tight" style={{ color: colors[i % colors.length] }}>
                {record.value}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
