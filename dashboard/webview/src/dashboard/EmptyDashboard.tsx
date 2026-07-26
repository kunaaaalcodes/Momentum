import { useDashboardStore } from './store'
import { WIDGET_REGISTRY } from './registry'
import { Plus, Sparkle, Layout } from '@phosphor-icons/react'

interface EmptyDashboardProps {
  onAddWidget: () => void
}

export function EmptyDashboard({ onAddWidget }: EmptyDashboardProps) {
  const addWidget = useDashboardStore((s) => s.addWidget)

  const suggestions = WIDGET_REGISTRY.slice(0, 6)

  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-5">
        <Layout size={24} className="text-apple-tertiary" />
      </div>
      <h2 className="text-xl font-bold tracking-tight text-apple-text mb-1">Build your perfect workspace</h2>
      <p className="text-sm text-apple-secondary mb-8 text-center max-w-md">
        Your dashboard is empty. Add widgets to track your coding activity, focus, git, and more.
      </p>

      <button
        onClick={onAddWidget}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-apple-blue/10 text-apple-blue hover:bg-apple-blue/20 text-sm font-medium transition-all mb-8"
      >
        <Plus size={14} weight="bold" />
        Add Widgets
      </button>

      <div className="text-center mb-4">
        <p className="text-2xs text-apple-tertiary font-medium uppercase tracking-wider">Suggested Widgets</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-w-[500px] w-full">
        {suggestions.map((def) => (
          <button
            key={def.type}
            onClick={() => { addWidget(def.type, def.defaultSize) }}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.04] hover:border-white/[0.08] transition-all text-left group"
          >
            <Sparkle size={12} className="text-apple-tertiary group-hover:text-apple-blue transition-colors" />
            <span className="text-xs text-apple-secondary group-hover:text-apple-text transition-colors">{def.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
