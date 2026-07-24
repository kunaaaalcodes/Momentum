export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m`
  return `${seconds}s`
}

export function formatShortDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

export function timeAgo(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString()
}

export function computeBPM(todaySeconds: number, weeklyAvgSeconds: number, focusSeconds: number, sessionCount: number): number {
  const goalSeconds = 4 * 3600
  const activityRatio = Math.min(todaySeconds / goalSeconds, 1)
  const consistencyRatio = weeklyAvgSeconds > 0 ? Math.min(todaySeconds / Math.max(weeklyAvgSeconds, 1), 1.5) / 1.5 : 0.3
  const focusRatio = todaySeconds > 0 ? focusSeconds / todaySeconds : 0
  const sessionDensity = Math.min(sessionCount / 15, 1)

  const raw = (activityRatio * 40) + (consistencyRatio * 25) + (focusRatio * 20) + (sessionDensity * 15)
  return Math.round(Math.min(Math.max(raw, 0), 100))
}

export function getBPMStatus(bpm: number): { label: string; color: string } {
  if (bpm <= 0) return { label: 'Inactive', color: '#5c5c62' }
  if (bpm <= 30) return { label: 'Idle', color: '#eab308' }
  if (bpm <= 60) return { label: 'Warming Up', color: '#3b82f6' }
  if (bpm <= 80) return { label: 'Focused', color: '#22c55e' }
  if (bpm <= 95) return { label: 'Deep Flow', color: '#22c55e' }
  return { label: 'Peak Coding', color: '#a855f7' }
}

export function computeBP(todaySeconds: number, longestSessionSeconds: number): { systolic: number; diastolic: number } {
  const systolic = Math.min(Math.round((todaySeconds / 3600) * 30 + 80), 180)
  const diastolic = Math.min(Math.round((longestSessionSeconds / 3600) * 15 + 60), 120)
  return { systolic, diastolic }
}

export function computeOxygen(focusSeconds: number, totalActiveSeconds: number): number {
  if (totalActiveSeconds <= 0) return 0
  return Math.min(Math.round((focusSeconds / totalActiveSeconds) * 100), 100)
}
