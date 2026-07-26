import { useStore } from '../store'
import { GearSix, Bell } from '@phosphor-icons/react'

function MomentumLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="156" height="156" rx="32" fill="#050505"/>
      <rect x="2" y="2" width="156" height="156" rx="32" stroke="rgba(255,255,255,0.08)" stroke-width="1" fill="none"/>
      <path d="M24 80 A56 56 0 0 1 136 80" stroke="#34C759" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M136 80 A56 56 0 0 1 108 128" stroke="rgba(255,255,255,0.12)" stroke-width="3" stroke-linecap="round" fill="none" stroke-dasharray="3 5"/>
      <path d="M65 80 L80 68 L95 80 L80 92 Z" stroke="#34C759" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
      <circle cx="80" cy="80" r="3" fill="#34C759"/>
    </svg>
  )
}

export function TopHeader() {
  const setPage = useStore((s) => s.setPage)
  const data = useStore((s) => s.data)
  const isTracking = data?.isTracking ?? false
  const currentPage = useStore((s) => s.currentPage)

  return (
    <header className="sticky top-0 z-50 bg-apple-bg/80 backdrop-blur-xl border-b border-white/[0.04]">
      <div className="flex items-center justify-between h-14 px-5 max-w-[1600px] mx-auto">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <MomentumLogo />
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-semibold tracking-tight">Momentum</span>
            </div>
          </div>
          {isTracking && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[rgba(52,199,89,0.1)] border border-[rgba(52,199,89,0.2)]">
              <span className="w-1.5 h-1.5 rounded-full bg-apple-green animate-pulse-dot" />
              <span className="text-[9px] font-semibold text-apple-green tracking-widest uppercase">Live</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 mr-1">
            <div className="relative w-7 h-7 shrink-0">
              <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center border border-white/[0.06]">
                <MomentumLogo />
              </div>
              {isTracking && (
                <span className="absolute -bottom-px -right-px w-2.5 h-2.5 bg-apple-bg rounded-full flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-apple-green animate-pulse-dot" />
                </span>
              )}
            </div>
          </div>
          <button className="w-7 h-7 rounded-lg flex items-center justify-center text-apple-tertiary hover:text-apple-text hover:bg-white/5 transition-all duration-150">
            <Bell size={14} />
          </button>
          <button
            onClick={() => setPage(currentPage === 'settings' ? 'overview' : 'settings')}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-150 ${
              currentPage === 'settings'
                ? 'text-apple-green bg-[rgba(52,199,89,0.1)]'
                : 'text-apple-tertiary hover:text-apple-text hover:bg-white/5'
            }`}
          >
            <GearSix size={14} />
          </button>
        </div>
      </div>
    </header>
  )
}
