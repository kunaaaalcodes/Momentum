import { useStore } from '../store'
import { Sparkle, Lightbulb, Coffee, TrendUp, Fire, Trophy, Brain } from '@phosphor-icons/react'

const typeConfig: Record<string, { icon: typeof Brain; color: string; bg: string }> = {
  productivity: { icon: TrendUp, color: '#34C759', bg: 'rgba(52,199,89,0.1)' },
  focus: { icon: Brain, color: '#007AFF', bg: 'rgba(0,122,255,0.1)' },
  break: { icon: Coffee, color: '#FF9F0A', bg: 'rgba(255,159,10,0.1)' },
  streak: { icon: Fire, color: '#FF453A', bg: 'rgba(255,69,58,0.1)' },
  comparison: { icon: Lightbulb, color: '#BF5AF2', bg: 'rgba(191,90,242,0.1)' },
  milestone: { icon: Trophy, color: '#FFD60A', bg: 'rgba(255,214,10,0.1)' },
}

export function AICoachCard() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { aiCoach } = data

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <Sparkle size={14} className="text-apple-purple" weight="fill" />
        <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">AI Coach</h3>
      </div>

      <div className="space-y-2">
        {aiCoach.slice(0, 4).map((insight, i) => {
          const config = typeConfig[insight.type] || typeConfig.productivity
          const Icon = config.icon

          return (
            <div
              key={i}
              className="flex items-start gap-2.5 p-2.5 rounded-xl transition-all duration-200 hover:bg-white/[0.02]"
            >
              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: config.bg }}>
                <Icon size={13} style={{ color: config.color }} />
              </div>
              <p className="text-sm text-apple-text leading-relaxed">{insight.message}</p>
            </div>
          )
        })}
      </div>

      {aiCoach.length === 0 && (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <Brain size={24} className="text-apple-tertiary mb-2" />
          <p className="text-sm text-apple-secondary">No insights yet. Start coding to generate your personal coach insights.</p>
        </div>
      )}
    </div>
  )
}
