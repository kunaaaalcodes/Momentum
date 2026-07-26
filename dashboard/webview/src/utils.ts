import type { SessionHistoryItem } from './types'

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m`
  return `${seconds}s`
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

export function computePulseScore(
  todaySeconds: number,
  weeklyAvgSeconds: number,
  focusSeconds: number,
  sessionCount: number,
  streakDays: number
): { score: number; label: string; color: string } {
  const goalSeconds = 4 * 3600
  const activityRatio = Math.min(todaySeconds / goalSeconds, 1)
  const consistencyRatio = weeklyAvgSeconds > 0 ? Math.min(todaySeconds / Math.max(weeklyAvgSeconds, 1), 1.5) / 1.5 : 0.3
  const focusRatio = todaySeconds > 0 ? focusSeconds / todaySeconds : 0
  const sessionDensity = Math.min(sessionCount / 12, 1)
  const streakBonus = Math.min(streakDays / 30, 1) * 0.1

  const raw = (activityRatio * 35) + (consistencyRatio * 20) + (focusRatio * 20) + (sessionDensity * 15) + (streakBonus * 10)
  const score = Math.round(Math.min(Math.max(raw, 0), 100))

  let label: string
  let color: string
  if (score <= 0) { label = 'Inactive'; color = '#5c5c62' }
  else if (score <= 25) { label = 'Idle'; color = '#FF9F0A' }
  else if (score <= 45) { label = 'Warming Up'; color = '#007AFF' }
  else if (score <= 65) { label = 'Focused'; color = '#34C759' }
  else if (score <= 85) { label = 'Deep Flow'; color = '#34C759' }
  else { label = 'Peak Coding'; color = '#BF5AF2' }

  return { score, label, color }
}
