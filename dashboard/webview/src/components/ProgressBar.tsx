export function ProgressBar({ value, max, label, color = 'bg-white/40' }: {
  value: number
  max: number
  label: string
  color?: string
}) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0
  return (
    <div className="flex items-center gap-2">
      {label && <span className="text-xs text-text-tertiary w-16 truncate shrink-0 font-medium">{label}</span>}
      <div className="flex-1 h-2 bg-white/[0.06] rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-1000 ease-out`}
          style={{ width: `${pct}%`, boxShadow: pct > 0 ? '0 0 8px rgba(255,255,255,0.1)' : 'none' }}
        />
      </div>
      <span className="text-[10px] text-text-tertiary w-10 text-right shrink-0 font-mono tabular-nums">{Math.round(pct)}%</span>
    </div>
  )
}
