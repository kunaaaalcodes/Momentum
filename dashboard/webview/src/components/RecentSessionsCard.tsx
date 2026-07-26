import { useStore } from '../store'
import { Clock, Code, GitBranch, Target, Sparkle } from '@phosphor-icons/react'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m`
  return `${seconds}s`
}

export function RecentSessionsCard() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { sessionHistory } = data

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-apple-teal" weight="fill" />
          <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">Recent Sessions</h3>
        </div>
        <span className="text-2xs text-apple-tertiary">{sessionHistory.length} sessions</span>
      </div>

      <div className="space-y-2">
        {sessionHistory.slice(0, 8).map((session) => (
          <div key={session.id} className="group flex items-center gap-3 py-2 px-3 rounded-xl hover:bg-white/[0.03] transition-all duration-200">
            <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${session.isFocus ? 'bg-apple-green' : 'bg-apple-tertiary'}`} />

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-apple-text truncate">{session.projectName}</span>
                {session.isFocus && (
                  <Target size={10} className="text-apple-green shrink-0" weight="fill" />
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-2xs text-apple-tertiary">{formatDuration(session.activeSeconds)}</span>
                {session.language && (
                  <>
                    <span className="text-2xs text-apple-tertiary">·</span>
                    <Code size={9} className="text-apple-tertiary" />
                    <span className="text-2xs text-apple-tertiary">{session.language}</span>
                  </>
                )}
              </div>
              {session.aiSummary && (
                <p className="text-2xs text-apple-secondary mt-0.5 leading-relaxed line-clamp-1">{session.aiSummary}</p>
              )}
            </div>

            <div className="shrink-0 text-right">
              <div className="flex items-center gap-1">
                <Sparkle size={9} className="text-apple-tertiary" />
                <span className="text-2xs font-medium text-apple-tertiary">{session.flowScore}</span>
              </div>
              <p className="text-2xs text-apple-tertiary">{dayjs(session.startTime).fromNow()}</p>
            </div>
          </div>
        ))}
      </div>

      {sessionHistory.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Clock size={24} className="text-apple-tertiary mb-2" />
          <p className="text-sm text-apple-secondary">No sessions yet. Start coding to see your history.</p>
        </div>
      )}
    </div>
  )
}
