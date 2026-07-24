import { useStore } from './store'
import { useVsCode } from './hooks/useVsCode'
import { Sidebar } from './components/Sidebar'
import { Overview } from './pages/Overview'
import { Projects } from './pages/Projects'
import { Languages } from './pages/Languages'
import { Sessions } from './pages/Sessions'
import { Settings } from './pages/Settings'

export default function App() {
  useVsCode()
  const currentPage = useStore((s) => s.currentPage)
  const data = useStore((s) => s.data)
  const loading = useStore((s) => s.loading)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-surface">
        <div className="text-center">
          <div className="animate-pulse-slow w-8 h-8 border-2 border-white/20 border-t-white/60 rounded-full mx-auto mb-3" />
          <p className="text-text-secondary text-xs font-medium tracking-wide">Loading DevPulse…</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="flex h-screen bg-surface text-text-primary antialiased">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-3">
        {currentPage === 'overview' && <Overview />}
        {currentPage === 'projects' && <Projects />}
        {currentPage === 'languages' && <Languages />}
        {currentPage === 'sessions' && <Sessions />}
        {currentPage === 'settings' && <Settings />}
      </main>
    </div>
  )
}
