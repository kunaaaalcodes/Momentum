import { useStore } from '../store'
import { formatDuration } from '../utils'
import { ProgressBar } from '../components/ProgressBar'
import type { LanguageStats } from '../types'

const COLORS = ['bg-white/40', 'bg-white/30', 'bg-white/25', 'bg-white/20', 'bg-white/15', 'bg-white/10', 'bg-white/8']

export function Languages() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { languageStats } = data

  return (
    <div className="max-w-4xl">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-text-primary tracking-tight">Languages</h2>
      </div>

      {languageStats.length === 0 ? (
        <div className="bg-surface-card border border-border rounded-xl p-6 text-center flex flex-col items-center gap-2">
          <p className="text-2xl opacity-40">💻</p>
          <p className="text-sm text-text-tertiary font-medium">No languages detected</p>
          <p className="text-xs text-text-tertiary/60">Languages will appear as you edit files</p>
        </div>
      ) : (
        <div className="bg-surface-card border border-border rounded-xl p-4">
          <div className="space-y-3">
            {languageStats.map((lang: LanguageStats, i: number) => (
              <div key={lang.language}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-text-primary font-medium">{lang.language}</span>
                  <span className="text-[11px] text-text-tertiary font-mono">
                    {formatDuration(lang.totalSeconds)}
                    <span className="text-text-tertiary/60 ml-1">({lang.percentage}%)</span>
                  </span>
                </div>
                <ProgressBar
                  value={lang.totalSeconds}
                  max={languageStats[0].totalSeconds}
                  label=""
                  color={COLORS[i % COLORS.length]}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
