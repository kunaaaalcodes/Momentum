import { useMemo } from 'react'

interface ECGConfig {
  color: string
  glowColor: string
  amplitude: number
  interval: number
  speed: number
  beatWidth: number
}

function getTier(bpm: number, idle: boolean): number {
  if (idle || bpm <= 0) return 0
  if (bpm <= 25) return 1
  if (bpm <= 50) return 2
  if (bpm <= 70) return 3
  if (bpm <= 90) return 4
  return 5
}

const TIERS: Record<number, ECGConfig> = {
  0: { color: '#5c5c62', glowColor: '#3f3f46', amplitude: 0.5, interval: 200, speed: 12, beatWidth: 60 },
  1: { color: '#b91c1c', glowColor: '#7f1d1d', amplitude: 3, interval: 170, speed: 10, beatWidth: 55 },
  2: { color: '#f59e0b', glowColor: '#d97706', amplitude: 9, interval: 135, speed: 7, beatWidth: 50 },
  3: { color: '#a3e635', glowColor: '#65a30d', amplitude: 17, interval: 100, speed: 4.5, beatWidth: 55 },
  4: { color: '#22c55e', glowColor: '#166534', amplitude: 25, interval: 80, speed: 3, beatWidth: 60 },
  5: { color: '#00ff66', glowColor: '#00cc44', amplitude: 30, interval: 65, speed: 2, beatWidth: 65 },
}

function generateBeat(x: number, mid: number, amp: number, w: number, first: boolean): string {
  const start = first ? `M${x},${mid} ` : ''
  if (amp < 1.5) return `${start}Q${x + w * 0.5},${mid + (Math.random() - 0.5) * 0.3} ${x + w},${mid} `

  const pw = w * 0.22
  const qrsw = w * 0.26
  const tw = w * 0.24
  const rest = w - pw - qrsw - tw

  const p1 = x
  const pPeak = x + pw * 0.45
  const pEnd = x + pw

  const qStart = pEnd + rest * 0.15
  const qEnd = qStart + qrsw * 0.15
  const rPeak = qStart + qrsw * 0.55
  const sEnd = qStart + qrsw

  const tStart = sEnd + rest * 0.35
  const tPeak = tStart + tw * 0.45
  const tEnd = tStart + tw

  const endX = tEnd + rest * 0.25

  const segments = [
    `C${p1 + pw * 0.08},${mid} ${p1 + pw * 0.2},${mid - amp * 0.1} ${pPeak},${mid - amp * 0.1}`,
    `C${p1 + pw * 0.6},${mid - amp * 0.1} ${pEnd - pw * 0.08},${mid} ${pEnd},${mid}`,
    `Q${pEnd + rest * 0.08},${mid} ${qStart},${mid}`,
    `C${qStart + qrsw * 0.04},${mid} ${qStart + qrsw * 0.08},${mid + amp * 0.12} ${qEnd},${mid + amp * 0.12}`,
    `C${qEnd + qrsw * 0.05},${mid + amp * 0.12} ${qEnd + qrsw * 0.1},${mid - amp * 0.7} ${rPeak},${mid - amp}`,
    `C${rPeak + qrsw * 0.1},${mid - amp * 0.68} ${rPeak + qrsw * 0.18},${mid + amp * 0.12} ${sEnd},${mid + amp * 0.08}`,
    `C${sEnd + qrsw * 0.04},${mid} ${sEnd + qrsw * 0.08},${mid} ${sEnd + qrsw * 0.12},${mid}`,
    `Q${sEnd + rest * 0.18},${mid} ${tStart},${mid}`,
    `C${tStart + tw * 0.1},${mid} ${tStart + tw * 0.25},${mid - amp * 0.22} ${tPeak},${mid - amp * 0.2}`,
    `C${tPeak + tw * 0.2},${mid - amp * 0.18} ${tPeak + tw * 0.35},${mid} ${tEnd},${mid}`,
    `Q${tEnd + rest * 0.12},${mid} ${endX},${mid} `,
  ]

  return start + segments.join(' ')
}

function buildPath(width: number, height: number, cfg: ECGConfig): string {
  const mid = height / 2
  const totalWidth = width * 2
  const beats = Math.max(Math.ceil(totalWidth / Math.max(cfg.interval, 20)), 5)
  let path = ''
  let x = 0

  for (let i = 0; i < beats; i++) {
    const jitter = 0.78 + Math.random() * 0.44
    const amp = Math.max(cfg.amplitude * (0.8 + Math.random() * 0.4), 0.3)
    path += generateBeat(x, mid, amp, cfg.beatWidth, i === 0)
    x += cfg.interval * jitter
  }

  path += `L${Math.max(x, totalWidth + 50)},${mid}`
  return path
}

interface ECGMonitorProps {
  bpm: number
  isActive: boolean
  isIdle: boolean
}

export function ECGMonitor({ bpm, isActive, isIdle }: ECGMonitorProps) {
  const tier = getTier(bpm, !isActive || isIdle)
  const cfg = TIERS[tier]

  const viewWidth = 640
  const viewHeight = 72

  const pathData = useMemo(() => buildPath(viewWidth, viewHeight, cfg), [tier])

  return (
    <div className="relative w-full overflow-hidden rounded-sm select-none" style={{ height: `${viewHeight}px` }}>
      <svg
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="none"
        style={{ willChange: 'transform' }}
      >
        <defs>
          <filter id={`ecg-glow-${tier}`}>
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={`ecg-soft-glow-${tier}`}>
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id={`ecg-gradient-${tier}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={cfg.color} stopOpacity="0.12" />
            <stop offset="60%" stopColor={cfg.color} stopOpacity="0.04" />
            <stop offset="100%" stopColor={cfg.color} stopOpacity="0" />
          </linearGradient>
        </defs>

        <g style={{ animation: `ecg-scroll ${cfg.speed}s linear infinite`, willChange: 'transform' }}>
          <path
            d={pathData}
            fill="none"
            stroke={cfg.color}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#ecg-glow-${tier})`}
            style={{ transition: 'stroke 0.6s ease' }}
          />
          <path
            d={pathData}
            fill="none"
            stroke={`url(#ecg-gradient-${tier})`}
            strokeWidth="14"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.4"
          />
          <path
            d={pathData}
            fill="none"
            stroke={cfg.color}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#ecg-soft-glow-${tier})`}
            opacity="0.35"
          />
        </g>
      </svg>

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, transparent 0%, transparent 20%, ${cfg.color}08 45%, ${cfg.color}15 50%, ${cfg.color}08 55%, transparent 80%, transparent 100%)`,
          animation: `ecg-scan ${cfg.speed * 1.2}s linear infinite`,
          willChange: 'transform',
        }}
      />
    </div>
  )
}
