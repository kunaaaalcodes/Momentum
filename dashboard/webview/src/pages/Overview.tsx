import { useStore } from '../store'
import { ECGMonitor } from '../components/ECGMonitor'
import { BarChartCard, PieChartCard } from '../components/Charts'
import { formatShortDuration, timeAgo, formatDuration, computeBPM, getBPMStatus, computeBP } from '../utils'
import type { TodayStats, SessionHistory, ProjectStats } from '../types'

const GOAL_HOURS = 4

function computeGoalProgress(seconds: number): number {
  return Math.min(Math.round((seconds / (GOAL_HOURS * 3600)) * 100), 100)
}

function computeStreak(dailyStats: TodayStats[]): number {
  let streak = 0
  for (let i = dailyStats.length - 1; i >= 0; i--) {
    if (dailyStats[i].totalActiveSeconds > 0) {
      streak++
    } else {
      break
    }
  }
  return streak
}

function getFocusLabel(focusSeconds: number, totalSeconds: number): { label: string; color: string } {
  if (totalSeconds <= 0) return { label: 'No data', color: '#5c5c62' }
  const ratio = focusSeconds / totalSeconds
  if (ratio >= 0.7) return { label: 'Excellent', color: '#22c55e' }
  if (ratio >= 0.4) return { label: 'Good', color: '#3b82f6' }
  if (ratio >= 0.15) return { label: 'Moderate', color: '#eab308' }
  return { label: 'Low', color: '#ef4444' }
}

function getActivityLabel(systolic: number): { label: string; color: string } {
  if (systolic >= 150) return { label: 'High Output', color: '#a855f7' }
  if (systolic >= 120) return { label: 'Sustained', color: '#22c55e' }
  if (systolic >= 90) return { label: 'Moderate', color: '#3b82f6' }
  return { label: 'Low', color: '#5c5c62' }
}

export function Overview() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { todayStats, weeklyStats, gitData, sessionHistory, projectStats, isTracking, longestSessionSeconds } = data

  const pulseScore = computeBPM(todayStats.totalActiveSeconds, weeklyStats.averageDailySeconds, todayStats.focusSeconds, todayStats.sessionCount)
  const pulseStatus = getBPMStatus(pulseScore)
  const bp = computeBP(todayStats.totalActiveSeconds, longestSessionSeconds)
  const activityLabel = getActivityLabel(bp.systolic)
  const focusPct = todayStats.totalActiveSeconds > 0 ? Math.round((todayStats.focusSeconds / todayStats.totalActiveSeconds) * 100) : 0
  const focusLabel = getFocusLabel(todayStats.focusSeconds, todayStats.totalActiveSeconds)
  const goalPct = computeGoalProgress(todayStats.totalActiveSeconds)
  const streak = computeStreak(weeklyStats.dailyStats)
  const avgDaily = formatShortDuration(weeklyStats.averageDailySeconds)

  const isActive = todayStats.totalActiveSeconds > 0
  const isIdle = !isTracking

  const weekChart = weeklyStats.dailyStats.map((d: TodayStats) => ({
    name: d.date.slice(5),
    value: d.totalActiveSeconds,
  }))

  const langData = Object.entries(todayStats.languageBreakdown)
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 5)
    .map(([name, value]) => ({ name, value: value as number }))

  const recentSessions = sessionHistory.slice(0, 5)
  const topProjects = projectStats.slice(0, 4)

  const avgPerSession = todayStats.sessionCount > 0
    ? Math.round(todayStats.totalActiveSeconds / todayStats.sessionCount / 60)
    : 0

  const insights: { text: string; color: string }[] = []
  if (isActive) {
    if (pulseScore >= 80) insights.push({ text: `Pulse elevated — ${pulseStatus.label}`, color: '#22c55e' })
    if (focusPct >= 50) insights.push({ text: `Focus at ${focusPct}%`, color: '#3b82f6' })
    if (avgPerSession >= 30) insights.push({ text: `Avg ${avgPerSession}m per session`, color: '#22c55e' })
    if (todayStats.sessionCount >= 10) insights.push({ text: `${todayStats.sessionCount} sessions today`, color: '#a855f7' })
  }

  return (
    <div className="max-w-5xl animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white tracking-tight">Developer Pulse</h2>
        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-semibold tracking-wider uppercase"
          style={{ backgroundColor: isActive ? 'rgba(34,197,94,0.12)' : 'rgba(110,110,115,0.1)', color: isActive ? '#22c55e' : '#6e6e73' }}>
          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-[#22c55e] animate-pulse-slow' : 'bg-text-tertiary'}`} />
          Live{!isActive && ' (Paused)'}
        </span>
      </div>

      <div className="bg-surface-card border rounded-xl p-3 mb-3 animate-slide-up" style={{ borderColor: `${pulseStatus.color}25` }}>
        <div className="flex items-center justify-between mb-0.5">
          <p className="text-[10px] font-semibold text-text-tertiary tracking-widest uppercase">Pulse Score</p>
          <span className="text-[9px] text-text-tertiary animate-pulse-slow">Live</span>
        </div>
        <ECGMonitor bpm={pulseScore} isActive={isActive} isIdle={isIdle} />
        <div className="flex items-end justify-between mt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-bold text-white tracking-tight tabular-nums">{isActive ? pulseScore : '\u2014'}</span>
            <span className="text-sm font-medium text-text-tertiary">/100</span>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold"
              style={{ backgroundColor: `${pulseStatus.color}15`, color: pulseStatus.color }}>
              {isActive ? pulseStatus.label : 'No activity'}
            </span>
            {!isActive && (
              <p className="text-[10px] text-text-tertiary mt-1">Start coding to see your pulse</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="animate-slide-up" style={{ animationDelay: '60ms' }}>
          <div className="bg-surface-card border border-border rounded-xl p-3 transition-all duration-200 hover:bg-surface-hover">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] font-semibold text-text-tertiary tracking-widest uppercase">Sessions</p>
              <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'animate-pulse-slow bg-red-400' : 'bg-text-tertiary'}`} />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-white tracking-tight tabular-nums">{isActive ? todayStats.sessionCount : '--'}</span>
              <span className="text-[11px] font-medium text-text-tertiary">today</span>
            </div>
            {isActive && (
              <p className="text-[11px] mt-0.5 text-text-tertiary/70">
                Avg {avgPerSession}m each
              </p>
            )}
          </div>
        </div>
        <div className="animate-slide-up" style={{ animationDelay: '90ms' }}>
          <div className="bg-surface-card border border-border rounded-xl p-3 transition-all duration-200 hover:bg-surface-hover">
            <p className="text-[10px] font-semibold text-text-tertiary tracking-widest uppercase mb-1">Focus</p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-white tracking-tight tabular-nums">{isActive ? focusPct : '--'}</span>
              <span className="text-[11px] font-medium" style={{ color: focusLabel.color }}>%</span>
            </div>
            {isActive && (
              <p className="text-[11px] mt-0.5" style={{ color: `${focusLabel.color}99` }}>{focusLabel.label}</p>
            )}
          </div>
        </div>
        <div className="animate-slide-up" style={{ animationDelay: '120ms' }}>
          <div className="bg-surface-card border border-border rounded-xl p-3 transition-all duration-200 hover:bg-surface-hover">
            <p className="text-[10px] font-semibold text-text-tertiary tracking-widest uppercase mb-1">Streak</p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-white tracking-tight tabular-nums">{streak > 0 ? `${streak}d` : '--'}</span>
            </div>
            {isActive && (
              <p className="text-[11px] mt-0.5" style={{ color: `${streak >= 3 ? '#22c55e' : streak > 0 ? '#eab308' : '#5c5c62'}99` }}>
                {streak > 0 ? `Avg ${avgDaily}/day` : 'Start today\'s streak'}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-surface-card border border-border rounded-xl p-3 mb-3 animate-slide-up" style={{ animationDelay: '150ms' }}>
        <p className="text-[10px] font-semibold text-text-tertiary tracking-widest uppercase mb-1.5">Today's Coding</p>
        <div className="flex items-baseline gap-1.5 mb-2">
          <span className="text-2xl font-bold text-white tracking-tight">{formatShortDuration(todayStats.totalActiveSeconds)}</span>
          <span className="text-sm text-text-tertiary">/ {GOAL_HOURS}h</span>
        </div>
        <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden mb-1.5">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{
              width: `${goalPct}%`,
              background: `linear-gradient(90deg, #3b82f6, ${goalPct >= 80 ? '#a855f7' : goalPct >= 50 ? '#22c55e' : '#3b82f6'})`,
              boxShadow: `0 0 8px ${goalPct >= 50 ? 'rgba(34,197,94,0.3)' : 'rgba(59,130,246,0.3)'}`,
            }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-text-tertiary font-mono tabular-nums">
          <span>{goalPct}%</span>
          <span>{formatShortDuration(GOAL_HOURS * 3600 - todayStats.totalActiveSeconds)} remaining</span>
        </div>
      </div>

      {isActive && insights.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3 animate-fade-in" style={{ animationDelay: '180ms' }}>
          {insights.map((insight, idx) => (
            <div key={idx} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-medium" style={{ backgroundColor: `${insight.color}12`, color: insight.color }}>
              <span className="w-1 h-1 rounded-full" style={{ backgroundColor: insight.color }} />
              {insight.text}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <div className="animate-fade-in" style={{ animationDelay: '220ms' }}>
          {weekChart.length > 0 ? (
            <BarChartCard data={weekChart} title="Weekly Coding Rhythm" unit="m" />
          ) : (
            <div className="bg-surface-card border border-border rounded-xl p-5 text-center flex flex-col items-center justify-center gap-3 min-h-[160px]">
              <p className="text-3xl opacity-20">{'\u{231A}'}</p>
              <div>
                <p className="text-sm text-text-tertiary font-medium">No activity this week</p>
                <p className="text-xs text-text-tertiary/50 mt-1">Start coding to see your rhythm</p>
              </div>
            </div>
          )}
        </div>
        <div className="animate-fade-in" style={{ animationDelay: '260ms' }}>
          {langData.length > 0 ? (
            <PieChartCard data={langData} title="Language Breakdown" />
          ) : (
            <div className="bg-surface-card border border-border rounded-xl p-5 text-center flex flex-col items-center justify-center gap-3 min-h-[160px]">
              <p className="text-3xl opacity-20">{'\u{1F4BB}'}</p>
              <div>
                <p className="text-sm text-text-tertiary font-medium">No language data</p>
                <p className="text-xs text-text-tertiary/50 mt-1">Language breakdown appears as you code</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {topProjects.length > 0 && (
        <div className="bg-surface-card border border-border rounded-xl p-4 mb-4 animate-fade-in" style={{ animationDelay: '300ms' }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm opacity-40">{'\u{1F4C1}'}</span>
            <h3 className="text-[10px] font-medium text-text-tertiary tracking-widest uppercase">Active Projects</h3>
          </div>
          <div className="space-y-2">
            {topProjects.map((project: ProjectStats) => (
              <div key={project.projectId} className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0 flex-1 mr-3">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-blue-500/60" />
                  <p className="text-xs text-text-primary truncate font-medium">{project.projectName}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[10px] text-text-tertiary">{project.sessionCount} session{project.sessionCount !== 1 ? 's' : ''}</span>
                  <span className="text-xs text-text-primary font-mono tabular-nums">{formatDuration(project.totalSeconds)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-surface-card border border-border rounded-xl p-4 mb-4 animate-fade-in" style={{ animationDelay: '340ms' }}>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm opacity-40">{'\u{1F500}'}</span>
          <h3 className="text-[10px] font-medium text-text-tertiary tracking-widest uppercase">Repository Status</h3>
        </div>
        {gitData.repository ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-[10px] text-text-tertiary font-medium mb-0.5">Repository</p>
              <div className="flex items-center gap-1.5">
                <span className="text-xs opacity-40">{'\u{1F4E6}'}</span>
                <p className="text-sm text-text-primary font-medium truncate">{gitData.repository}</p>
              </div>
            </div>
            <div>
              <p className="text-[10px] text-text-tertiary font-medium mb-0.5">Branch</p>
              <div className="flex items-center gap-1.5">
                <span className="text-xs opacity-40">{'\u{2442}'}</span>
                <p className="text-sm text-text-primary font-mono truncate">{gitData.branch ?? 'N/A'}</p>
              </div>
            </div>
            <div>
              <p className="text-[10px] text-text-tertiary font-medium mb-0.5">Commits</p>
              <p className="text-sm text-text-primary font-semibold">{gitData.commitCount}</p>
            </div>
            <div>
              <p className="text-[10px] text-text-tertiary font-medium mb-0.5">Last Commit</p>
              <p className="text-sm text-text-primary">{gitData.lastCommitAt ? timeAgo(gitData.lastCommitAt) : 'N/A'}</p>
            </div>
          </div>
        ) : (
          <div className="text-center py-3">
            <p className="text-sm text-text-tertiary font-medium">No repository detected</p>
            <p className="text-xs text-text-tertiary/50 mt-1">Open a Git repository to see details</p>
          </div>
        )}
      </div>

      {recentSessions.length > 0 && (
        <div className="bg-surface-card border border-border rounded-xl p-4 mb-6 animate-fade-in" style={{ animationDelay: '380ms' }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm opacity-40">{'\u{23F1}'}</span>
            <h3 className="text-[10px] font-medium text-text-tertiary tracking-widest uppercase">Recent Sessions</h3>
          </div>
          <div className="space-y-2">
            {recentSessions.map((session: SessionHistory) => (
              <div key={session.id} className="flex items-center justify-between group">
                <div className="flex items-center gap-2 min-w-0 flex-1 mr-2">
                  <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${session.isFocus ? 'bg-green-500/60' : 'bg-white/30'}`} />
                  <p className="text-xs text-text-primary truncate">{session.projectName}</p>
                  <span className="text-[9px] text-text-tertiary/50 hidden group-hover:inline">{timeAgo(session.startTime)}</span>
                </div>
                <span className="text-[11px] text-text-tertiary font-mono tabular-nums shrink-0">{formatDuration(session.activeSeconds)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
