import { useStore } from '../store'
import { useEffect, useState } from 'react'

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

function formatTime(secondsSinceMidnight: number): string {
  const h = Math.floor(secondsSinceMidnight / 3600) % 12 || 12
  const m = String(Math.floor((secondsSinceMidnight % 3600) / 60)).padStart(2, '0')
  return `${h}:${m} ${secondsSinceMidnight < 43200 ? 'AM' : 'PM'}`
}

function getFlowLabel(score: number): string {
  if (score >= 90) return 'In Flow'
  if (score >= 70) return 'Focused'
  if (score >= 40) return 'Warming Up'
  if (score > 0) return 'Distracted'
  return 'Idle'
}

function getFlowAccent(score: number): string {
  if (score >= 90) return '#34C759'
  if (score >= 70) return '#0A84FF'
  if (score >= 40) return '#FF9F0A'
  return '#FF453A'
}

function AnimatedValue({ value }: { value: number }) {
  const [d, setD] = useState(0)
  useEffect(() => {
    const from = d; const dur = 900; const s = performance.now()
    const raf = requestAnimationFrame(function fn(t) {
      const p = Math.min((t - s) / dur, 1); const e = 1 - Math.pow(1 - p, 3)
      setD(Math.round(from + (value - from) * e))
      if (p < 1) requestAnimationFrame(fn)
    })
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return <>{d}</>
}

function MiniRing({ percent, color, size = 40 }: { percent: number; color: string; size?: number }) {
  const r = size * 0.38; const sw = size * 0.08; const c = size / 2; const circ = 2 * Math.PI * r
  const [off, setOff] = useState(circ)
  useEffect(() => {
    const t = setTimeout(() => setOff(circ - (circ * Math.min(percent, 100)) / 100), 200)
    return () => clearTimeout(t)
  }, [percent, circ])
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0 -rotate-90">
      <circle cx={c} cy={c} r={r} fill="none" stroke={`${color}10`} strokeWidth={sw} />
      <circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={off}
        style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1)' }} />
    </svg>
  )
}

const SIZE = 290; const C = SIZE / 2

function ActivityRing({ percent, color, radius, strokeWidth, delay = 0 }: { percent: number; color: string; radius: number; strokeWidth: number; delay?: number }) {
  const circ = 2 * Math.PI * radius; const [off, setOff] = useState(circ)
  useEffect(() => {
    const t = setTimeout(() => setOff(circ - (circ * Math.min(percent, 100)) / 100), delay)
    return () => clearTimeout(t)
  }, [percent, circ, delay])
  return (
    <svg className="absolute inset-0 -rotate-90" width="100%" height="100%" viewBox={`0 0 ${SIZE} ${SIZE}`}>
      <circle cx={C} cy={C} r={radius} fill="none" stroke={`${color}0d`} strokeWidth={strokeWidth} />
      <circle cx={C} cy={C} r={radius} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={off}
        filter="url(#rg)"
        style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.16, 1, 0.3, 1)' }} />
    </svg>
  )
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between py-0.5">
      <span className="text-[9px] text-[#48484A] font-semibold uppercase tracking-[0.08em]">{label}</span>
      <span className={`text-[11px] text-white font-medium truncate max-w-[55%] text-right ${mono ? 'tabular-nums' : ''}`}
        style={mono ? { fontFamily: 'ui-monospace, SFMono-Regular, SF Mono, Menlo, monospace' } : {}}>
        {value}
      </span>
    </div>
  )
}

function MetricCard({ label, value, accent, percent, icon }: { label: string; value: string; accent: string; percent: number; icon: string }) {
  return (
    <div className="rounded-[16px] p-3 flex items-center gap-3 transition-all duration-200 hover:scale-[1.02] cursor-default"
      style={{ background: '#0A0A0A', border: '1px solid rgba(255,255,255,0.04)' }}>
      <div className="relative shrink-0" style={{ width: 44, height: 44 }}>
        <MiniRing percent={percent} color={accent} size={44} />
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
          <span className="text-[8px] font-bold text-white tabular-nums">{value}</span>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-[9px]" style={{ color: accent }}>{icon}</span>
          <span className="text-[8px] text-[#636366] font-semibold uppercase tracking-[0.06em]">{label}</span>
        </div>
        <div className="mt-1.5 h-[2px] rounded-full overflow-hidden" style={{ background: `${accent}12` }}>
          <div className="h-full rounded-full"
            style={{ width: `${Math.min(percent, 100)}%`, background: accent, transition: 'width 1.2s cubic-bezier(0.16, 1, 0.3, 1)' }} />
        </div>
      </div>
    </div>
  )
}

function RightMetric({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-[9px] text-[#48484A] font-semibold uppercase tracking-[0.06em]">{label}</span>
      <span className="text-[11px] text-white font-semibold tabular-nums text-right">{value}</span>
    </div>
  )
}

export function HeroCard() {
  const data = useStore((s) => s.data)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!data?.isTracking) return
    const interval = setInterval(() => setElapsed((p) => p + 1), 1000)
    return () => clearInterval(interval)
  }, [data?.isTracking])

  if (!data) return null

  const { liveSession, todayStats, workspaceInfo, focusMetrics, isTracking } = data
  const totalSeconds = liveSession.sessionTimer + elapsed
  const totalMinutes = Math.round(totalSeconds / 60)
  const goalSeconds = 4 * 3600
  const buildPercent = Math.min((totalSeconds / goalSeconds) * 100, 100)
  const focusPercent = totalSeconds > 0 ? Math.min((todayStats.focusSeconds / totalSeconds) * 100, 100) : 0
  const flowPercent = liveSession.flowScore
  const flowAccent = getFlowAccent(liveSession.flowScore)
  const flowLabel = getFlowLabel(liveSession.flowScore)
  const focusMinutes = Math.round(todayStats.focusSeconds / 60)
  const deepWorkMin = focusMetrics?.deepWorkMinutes ?? 0
  const now = new Date()
  const sessionStartSec = Math.max(0, (now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()) - totalSeconds)
  const sessionStartStr = formatTime(sessionStartSec)
  const R1 = 126; const SW1 = 8
  const R2 = 112; const SW2 = 7
  const R3 = 98; const SW3 = 6

  return (
    <div className="relative overflow-hidden rounded-[24px] border border-white/[0.05]" style={{ background: '#050505' }}>
      <div className="absolute inset-0 pointer-events-none opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: '200px 200px',
        }} />

      <div className="relative px-5 py-4">
        <svg width="0" height="0" style={{ position: 'absolute' }}>
          <defs>
            <filter id="rg" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" result="blur"/>
              <feComposite in="SourceGraphic" in2="blur" operator="over"/>
            </filter>
          </defs>
        </svg>

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <h2 className="text-[15px] font-bold tracking-tight text-white">Live Session</h2>
            {isTracking && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full" style={{ background: 'rgba(52,199,89,0.08)', border: '1px solid rgba(52,199,89,0.12)' }}>
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inset-0 rounded-full bg-[#34C759] animate-ping opacity-40" style={{ animationDuration: '1.8s' }} />
                  <span className="relative rounded-full w-1.5 h-1.5 bg-[#34C759]" />
                </span>
                <span className="text-[8px] font-bold text-[#34C759] tracking-[0.1em] uppercase">Live</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg" style={{ background: `${flowAccent}0d`, border: `1px solid ${flowAccent}20` }}>
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inset-0 rounded-full animate-ping opacity-20" style={{ backgroundColor: flowAccent, animationDuration: '2.5s' }} />
              <span className="relative rounded-full w-1.5 h-1.5" style={{ backgroundColor: flowAccent }} />
            </span>
            <span className="text-[9px] font-bold" style={{ color: flowAccent }}>{flowLabel}</span>
            <span className="text-[8px] text-[#636366] font-normal">· {formatDuration(totalSeconds)}</span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-4">

          <div className="lg:w-[180px] shrink-0 space-y-0.5">
            <InfoRow label="Project" value={workspaceInfo?.projectName || '—'} />
            <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)' }} />
            <InfoRow label="Branch" value={workspaceInfo?.currentBranch || '—'} mono />
            <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)' }} />
            <InfoRow label="Started" value={isTracking ? sessionStartStr : '—'} />
            <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)' }} />
            <InfoRow label="Goal" value={liveSession.currentGoal} />
            <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)' }} />
            <InfoRow label="Est. Finish" value={liveSession.estimatedFinishTime || '—'} />
            <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)' }} />
            <InfoRow label="Environment" value={workspaceInfo?.currentEnvironment || '—'} />
          </div>

          <div className="flex-1 flex flex-col items-center justify-center min-w-0">
            <div className="relative" style={{ width: SIZE, height: SIZE }}>
              <ActivityRing percent={buildPercent} color="#34C759" radius={R1} strokeWidth={SW1} delay={100} />
              <ActivityRing percent={focusPercent} color="#0A84FF" radius={R2} strokeWidth={SW2} delay={250} />
              <ActivityRing percent={flowPercent} color="#8B5CF6" radius={R3} strokeWidth={SW3} delay={400} />
              <div className="absolute inset-0 flex flex-col items-center justify-center select-none">
                <span className="text-[52px] font-bold tracking-tighter text-white leading-none">
                  <AnimatedValue value={totalMinutes} />
                </span>
                <span className="text-[9px] text-[#636366] font-medium tracking-[0.03em] -mt-0.5">minutes coding</span>
              </div>
            </div>
            <div className="flex items-center gap-4 mt-1.5">
              {[
                { color: '#34C759', label: 'Build', value: formatDuration(totalSeconds) },
                { color: '#0A84FF', label: 'Focus', value: `${focusMinutes}m` },
                { color: '#8B5CF6', label: 'Flow', value: `${liveSession.flowScore}%` },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-1.5">
                  <div className="w-1 h-1 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                  <span className="text-[8px] text-[#636366] font-semibold uppercase tracking-[0.08em]">{s.label}</span>
                  <span className="text-[9px] text-white font-semibold tabular-nums">{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:w-[160px] shrink-0 flex flex-col justify-center">
            <RightMetric label="Flow Score" value={`${liveSession.flowScore}%`} accent="#8B5CF6" />
            <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)' }} />
            <RightMetric label="Deep Focus" value={`${deepWorkMin}m`} accent="#0A84FF" />
            <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)' }} />
            <RightMetric label="Files" value={String(liveSession.filesEdited)} accent="#34C759" />
            <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)' }} />
            <RightMetric label="Language" value={liveSession.activeLanguage || '—'} accent="#FF9F0A" />
            <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)' }} />
            <RightMetric label="Keystrokes" value={String(liveSession.keystrokes)} accent="#64D2FF" />
            <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)' }} />
            <RightMetric label="Lines" value={String(liveSession.linesWritten)} accent="#FF6482" />
            <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)' }} />
            <RightMetric label="Distractions" value={String(liveSession.interruptions)} accent="#FF9F0A" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pt-3 border-t border-white/[0.05]">
          <MetricCard label="Coding Time" value={formatDuration(totalSeconds)} accent="#34C759" percent={buildPercent} icon="◉" />
          <MetricCard label="Deep Focus" value={`${focusMinutes}m`} accent="#0A84FF" percent={focusPercent} icon="⊡" />
          <MetricCard label="Flow Score" value={`${liveSession.flowScore}%`} accent="#8B5CF6" percent={flowPercent} icon="◉" />
          <MetricCard label="Files Edited" value={String(liveSession.filesEdited)} accent="#FF9F0A" percent={Math.min((liveSession.filesEdited / 20) * 100, 100)} icon="◷" />
        </div>
      </div>
    </div>
  )
}
