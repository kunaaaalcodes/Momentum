import { useStore } from '../store'
import { Page } from '../types'

const navItems: { id: Page; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: '\u{1F4CA}' },
  { id: 'projects', label: 'Projects', icon: '\u{1F4C1}' },
  { id: 'languages', label: 'Languages', icon: '\u{1F4BB}' },
  { id: 'sessions', label: 'Sessions', icon: '\u{23F1}' },
  { id: 'settings', label: 'Settings', icon: '\u{2699}\u{FE0F}' },
]

export function Sidebar() {
  const currentPage = useStore((s) => s.currentPage)
  const setPage = useStore((s) => s.setPage)
  const logoUri = useStore((s) => s.logoUri)
  const data = useStore((s) => s.data)
  const isTracking = data?.isTracking ?? false

  return (
    <aside className="w-44 bg-surface border-r border-border flex flex-col min-h-0 h-full select-none">
      <div className="px-4 py-4 border-b border-border shrink-0 flex items-center gap-3">
        {logoUri ? (
          <img src={logoUri} alt="DevPulse" className="w-7 h-7 object-contain invert" />
        ) : (
          <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold text-text-tertiary">D</div>
        )}
        <div className="flex flex-col">
          <span className="text-[15px] font-semibold text-text-primary tracking-tight leading-tight">DevPulse</span>
          <span className="flex items-center gap-1 text-[8px] mt-0.5">
            <span className={`w-1 h-1 rounded-full ${isTracking ? 'bg-accent-green animate-pulse-slow' : 'bg-text-tertiary'}`} />
            <span className="text-text-tertiary/50 font-medium tracking-wider uppercase">{isTracking ? 'Live' : 'Paused'}</span>
          </span>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-1 min-h-0">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-[13px] transition-all duration-150 shrink-0 ${
              currentPage === item.id
                ? 'text-white bg-white/[0.08] border-l-[2.5px] border-white font-semibold'
                : 'text-text-tertiary hover:text-text-secondary hover:bg-white/[0.04] border-l-[2.5px] border-transparent'
            }`}
          >
            <span className="text-sm">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="px-3 py-2 border-t border-border/50 shrink-0">
        <p className="text-[9px] text-text-tertiary/30 font-medium tracking-wider">DevPulse</p>
      </div>
    </aside>
  )
}
