import { useStore } from '../store'
import { Calendar } from '@phosphor-icons/react'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function WeeklyProgressCard() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { weeklyProgress, weeklyStats } = data
  const maxMin = Math.max(...weeklyProgress, 1)
  const weeklyHours = Math.round(weeklyStats.totalActiveSeconds / 3600 * 10) / 10

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-apple-blue" weight="fill" />
          <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">Weekly Progress</h3>
        </div>
        <span className="text-sm font-bold tracking-tight text-apple-text">{weeklyHours}h</span>
      </div>

      <div className="flex items-end gap-1.5 h-28 mb-3">
        {weeklyProgress.map((mins, i) => {
          const height = Math.max((mins / maxMin) * 100, 2)
          const isToday = i === new Date().getDay() - 1 || (i === 6 && new Date().getDay() === 0)
          const isActive = mins > 0

          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full relative" style={{ height: `${height}%` }}>
                <div
                  className={`absolute bottom-0 inset-x-0 rounded-sm transition-all duration-500 ${
                    isToday
                      ? 'bg-gradient-to-t from-apple-blue to-apple-teal'
                      : isActive
                        ? 'bg-white/20'
                        : 'bg-white/5'
                  }`}
                  style={{ height: '100%' }}
                />
              </div>
              <span className={`text-2xs font-medium ${
                isToday ? 'text-apple-blue' : 'text-apple-tertiary'
              }`}>
                {DAYS[i].charAt(0)}
              </span>
            </div>
          )
        })}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-white/[0.04]">
        <span className="text-2xs text-apple-tertiary">
          {weeklyStats.averageDailySeconds > 0
            ? `${Math.round(weeklyStats.averageDailySeconds / 60)}m avg daily`
            : 'No data this week'}
        </span>
        <span className="text-2xs text-apple-tertiary">
          {weeklyStats.totalActiveSeconds > 0
            ? `${weeklyStats.dailyStats.filter(d => d.totalActiveSeconds > 0).length} active days`
            : ''}
        </span>
      </div>
    </div>
  )
}
