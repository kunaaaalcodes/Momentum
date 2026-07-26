import { useStore } from '../store'
import { Sun, Clock, Target, Lightning, Flame, GitCommit } from '@phosphor-icons/react'

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

export function TodayProgress() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { todayStats, liveSession, streakDays, weeklyStats, sessionHistory } = data
  const totalActive = liveSession.isTracking ? liveSession.sessionTimer : todayStats.totalActiveSeconds
  const goalSeconds = 4 * 3600
  const progress = Math.min((totalActive / goalSeconds) * 100, 100)

  const focusSeconds = liveSession.isTracking
    ? Math.round(totalActive * (liveSession.flowScore / 100))
    : todayStats.focusSeconds

  const metrics = [
    { icon: Clock, label: 'Today', value: formatDuration(totalActive), color: '#34C759' },
    { icon: Target, label: 'Focus Time', value: formatDuration(todayStats.focusSeconds), color: '#007AFF' },
    { icon: Flame, label: 'Streak', value: `${streakDays}d`, color: '#FF9F0A' },
    { icon: Lightning, label: 'Flow', value: `${liveSession.flowScore}%`, color: '#BF5AF2' },
    { icon: GitCommit, label: 'Sessions', value: `${todayStats.sessionCount}`, color: '#5AC8FA' },
  ]

  const recentCommits = sessionHistory.filter(s => s.commitCount > 0).length > 0
  const hasShipped = todayStats.totalActiveSeconds > 3600 || recentCommits
  const projectedMinutes = weeklyStats.averageDailySeconds > 0
    ? Math.round((totalActive / weeklyStats.averageDailySeconds) * 100)
    : 0

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 lg:p-6 h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sun size={14} className="text-apple-yellow" weight="fill" />
          <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">Today's Progress</h3>
        </div>
        <span className={`text-2xs font-medium px-2 py-0.5 rounded-full ${
          hasShipped ? 'bg-[rgba(52,199,89,0.1)] text-apple-green' : 'bg-white/5 text-apple-tertiary'
        }`}>
          {hasShipped ? 'Shipping' : 'Building'}
        </span>
      </div>

      <div className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-apple-secondary">Daily Goal</span>
            <span className="text-sm font-semibold tracking-tight">{Math.round(progress)}%</span>
          </div>
          <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-apple-green to-apple-teal"
              style={{ width: `${progress}%`, transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          </div>
          <div className="flex justify-between text-2xs text-apple-tertiary">
            <span>{formatDuration(totalActive)}</span>
            <span>4h target</span>
          </div>
        </div>

        {weeklyStats.averageDailySeconds > 0 && (
          <div className="flex items-center gap-2 py-2 px-3 bg-white/[0.03] rounded-xl">
            <span className="text-2xs text-apple-secondary">vs. avg</span>
            <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-apple-blue"
                style={{ width: `${Math.min(projectedMinutes, 100)}%` }}
              />
            </div>
            <span className={`text-xs font-semibold ${projectedMinutes >= 100 ? 'text-apple-green' : 'text-apple-secondary'}`}>
              {projectedMinutes}%
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-5 gap-2 mt-5 pt-4 border-t border-white/[0.04]">
        {metrics.map((m) => {
          const Icon = m.icon
          return (
            <div key={m.label} className="text-center">
              <Icon size={14} className="mx-auto mb-1" style={{ color: m.color }} weight="fill" />
              <p className="text-sm font-bold tracking-tight">{m.value}</p>
              <p className="text-2xs text-apple-tertiary">{m.label}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
