interface StatCardProps {
  title: string
  value: string
  subtitle?: string
  icon?: string
  progress?: number
  hero?: boolean
  accentColor?: string
  suffix?: string
}

export function StatCard({ title, value, subtitle, icon, progress, hero, accentColor, suffix }: StatCardProps) {
  const color = accentColor ?? '#5c5c62'

  if (hero) {
    return (
      <div
        className="bg-surface-card border rounded-xl p-5 transition-all duration-200 relative overflow-hidden"
        style={{ borderColor: `${color}20` }}
      >
        <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at 30% 50%, ${color}08, transparent 70%)` }} />
        <div className="relative z-10">
          <p className="text-[10px] font-semibold text-text-tertiary tracking-widest uppercase mb-0.5">{title}</p>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-5xl font-bold text-white tracking-tight tabular-nums">{value}</span>
            {suffix && <span className="text-lg font-medium" style={{ color }}>{suffix}</span>}
          </div>
          {subtitle && (
            <p className="text-xs mt-2" style={{ color: `${color}cc` }}>
              <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5" style={{ backgroundColor: color }} />
              {subtitle}
            </p>
          )}
        </div>
        {progress !== undefined && (
          <div className="mt-3 h-1 bg-white/[0.04] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${Math.min(progress, 100)}%`, backgroundColor: color, boxShadow: `0 0 6px ${color}40` }}
            />
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      className="bg-surface-card border border-border rounded-xl p-3 transition-all duration-200 hover:bg-surface-hover group"
    >
      <div className="flex items-start justify-between mb-2">
        <p className="text-[10px] font-semibold text-text-tertiary tracking-widest uppercase">{title}</p>
        {icon && <span className="text-sm opacity-30 group-hover:opacity-50 transition-opacity">{icon}</span>}
      </div>
      <div className="flex items-baseline gap-1">
        <p className="text-xl font-bold text-white tracking-tight tabular-nums">{value}</p>
        {suffix && <span className="text-[11px] font-medium" style={{ color }}>{suffix}</span>}
      </div>
      {subtitle && <p className="text-[11px] mt-1" style={{ color: `${color}99` }}>{subtitle}</p>}
    </div>
  )
}
