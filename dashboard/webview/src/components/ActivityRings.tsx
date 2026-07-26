import { useStore } from '../store'

const CIRCUMFERENCE = 2 * Math.PI * 42

export function ActivityRings() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { todayStats, liveSession, focusMetrics } = data
  const totalActive = liveSession.isTracking ? liveSession.sessionTimer : todayStats.totalActiveSeconds
  const goalSeconds = 4 * 3600

  const activityPercent = Math.min((totalActive / goalSeconds) * 100, 100)
  const focusPercent = totalActive > 0
    ? Math.min((todayStats.focusSeconds / totalActive) * 100, 100)
    : 0
  const flowPercent = liveSession.flowScore

  const rings = [
    { label: 'Coding', percent: activityPercent, color: '#34C759', trail: 'rgba(52,199,89,0.15)' },
    { label: 'Focus', percent: focusPercent, color: '#007AFF', trail: 'rgba(0,122,255,0.15)' },
    { label: 'Flow', percent: flowPercent, color: '#BF5AF2', trail: 'rgba(191,90,242,0.15)' },
  ]

  const stats = [
    { label: 'Coding', value: Math.round(totalActive / 60), unit: 'min' },
    { label: 'Focus', value: Math.round(todayStats.focusSeconds / 60), unit: 'min' },
    { label: 'Flow', value: liveSession.flowScore, unit: '%' },
  ]

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex flex-col items-center space-y-5">
        <div className="relative w-36 h-36">
          {rings.map((ring, i) => {
            const offset = CIRCUMFERENCE - (CIRCUMFERENCE * ring.percent) / 100
            const strokeWidth = 5 - i * 1.2
            const radius = 42 - i * 7
            const circumference = 2 * Math.PI * radius
            const dashOffset = circumference - (circumference * ring.percent) / 100

            return (
              <svg key={ring.label} className="absolute inset-0 -rotate-90" width="144" height="144" viewBox="0 0 144 144">
                <circle
                  cx="72" cy="72" r={radius}
                  fill="none"
                  stroke={ring.trail}
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx="72" cy="72" r={radius}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
              </svg>
            )
          })}

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tracking-tight text-apple-text">
              {Math.round(totalActive / 60)}
            </span>
            <span className="text-2xs text-apple-secondary font-medium tracking-wider uppercase">minutes</span>
          </div>
        </div>

        <div className="flex justify-center gap-4 w-full">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="flex items-baseline justify-center gap-0.5">
                <span className="text-sm font-semibold tracking-tight">{s.value}</span>
                <span className="text-2xs text-apple-tertiary">{s.unit}</span>
              </div>
              <p className="text-2xs text-apple-tertiary font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
