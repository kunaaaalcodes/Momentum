import { useStore } from './store'
import { useVsCode } from './hooks/useVsCode'
import { TopHeader } from './components/TopHeader'
import { Overview } from './pages/Overview'
import { Settings } from './pages/Settings'

export default function App() {
  useVsCode()
  const currentPage = useStore((s) => s.currentPage)
  const data = useStore((s) => s.data)
  const loading = useStore((s) => s.loading)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-apple-bg">
        <div className="text-center space-y-4">
          <div className="relative mx-auto w-12 h-12">
            <svg width="48" height="48" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="animate-breathe">
              <rect x="2" y="2" width="156" height="156" rx="32" fill="#050505"/>
              <rect x="2" y="2" width="156" height="156" rx="32" stroke="rgba(255,255,255,0.08)" stroke-width="1" fill="none"/>
              <path d="M24 80 A56 56 0 0 1 136 80" stroke="#34C759" stroke-width="5" stroke-linecap="round" fill="none"/>
              <path d="M136 80 A56 56 0 0 1 108 128" stroke="rgba(255,255,255,0.12)" stroke-width="3" stroke-linecap="round" fill="none" stroke-dasharray="3 5"/>
              <path d="M65 80 L80 68 L95 80 L80 92 Z" stroke="#34C759" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
              <circle cx="80" cy="80" r="3" fill="#34C759"/>
            </svg>
          </div>
          <p className="text-apple-secondary text-sm font-medium tracking-tight">Momentum</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="flex flex-col h-screen bg-apple-bg text-apple-text antialiased">
      <TopHeader />
      <main className="flex-1 overflow-y-auto">
        {currentPage === 'overview' && <Overview />}
        {currentPage === 'settings' && <Settings />}
      </main>
    </div>
  )
}
