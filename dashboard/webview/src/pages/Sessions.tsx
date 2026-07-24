import { useStore } from '../store'
import { formatDuration } from '../utils'
import type { SessionHistory } from '../types'

export function Sessions() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { sessionHistory, isTracking } = data

  return (
    <div className="max-w-4xl">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-text-primary tracking-tight">Sessions</h2>
      </div>

      <div className="mb-3">
        <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-medium ${
          isTracking ? 'bg-white/10 text-text-primary' : 'bg-white/5 text-text-tertiary'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${isTracking ? 'bg-white animate-pulse-slow' : 'bg-text-tertiary'}`} />
          {isTracking ? 'Tracking Active' : 'Tracking Paused'}
        </div>
      </div>

      {sessionHistory.length === 0 ? (
        <div className="bg-surface-card border border-border rounded-xl p-6 text-center flex flex-col items-center gap-2">
          <p className="text-2xl opacity-40">⏱</p>
          <p className="text-sm text-text-tertiary font-medium">No sessions yet</p>
          <p className="text-xs text-text-tertiary/60">Sessions appear as you code</p>
        </div>
      ) : (
        <div className="space-y-1.5">
          {sessionHistory.map((session: SessionHistory) => (
            <div
              key={session.id}
              className="bg-surface-card border border-border rounded-xl p-3 flex items-center justify-between transition-all duration-150 hover:border-border-light"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1 mr-3">
                <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${session.isFocus ? 'bg-white/60' : 'bg-white/30'}`} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{session.projectName}</p>
                  <p className="text-[11px] text-text-tertiary mt-0.5">
                    {new Date(session.startTime).toLocaleString()}
                    {session.isFocus && ' · Focus'}
                  </p>
                </div>
              </div>
              <span className="text-sm font-mono text-text-primary/70 shrink-0">
                {formatDuration(session.activeSeconds)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
