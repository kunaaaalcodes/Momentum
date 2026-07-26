import { useState } from 'react'
import { useDashboardStore } from './store'
import { Layout, Plus, Check, Trash, PencilSimple } from '@phosphor-icons/react'

export function LayoutProfile() {
  const layouts = useDashboardStore((s) => s.layouts)
  const activeLayoutId = useDashboardStore((s) => s.activeLayoutId)
  const setActiveLayout = useDashboardStore((s) => s.setActiveLayout)
  const createLayout = useDashboardStore((s) => s.createLayout)
  const deleteLayout = useDashboardStore((s) => s.deleteLayout)
  const renameLayout = useDashboardStore((s) => s.renameLayout)
  const [open, setOpen] = useState(false)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')

  const active = layouts.find((l) => l.id === activeLayoutId)

  const handleCreate = () => {
    const name = `Layout ${layouts.length + 1}`
    createLayout(name)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-apple-secondary hover:text-apple-text text-2xs font-medium transition-colors"
      >
        <Layout size={10} />
        {active?.name || 'Layout'}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-40 min-w-[180px] bg-surface-card border border-white/10 rounded-xl py-1 shadow-2xl animate-scale-in">
            <div className="px-3 py-1.5 text-2xs text-apple-tertiary font-medium uppercase tracking-wider">Layouts</div>

            {layouts.map((layout) => (
              <div key={layout.id} className="flex items-center gap-1 px-1">
                {renamingId === layout.id ? (
                  <input
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onBlur={() => { renameLayout(layout.id, renameValue); setRenamingId(null) }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') { renameLayout(layout.id, renameValue); setRenamingId(null) }
                      if (e.key === 'Escape') setRenamingId(null)
                    }}
                    className="flex-1 px-2 py-1 rounded text-2xs bg-white/5 border border-white/10 text-apple-text outline-none"
                  />
                ) : (
                  <button
                    onClick={() => { setActiveLayout(layout.id); setOpen(false) }}
                    className={`flex-1 flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors ${
                      layout.id === activeLayoutId
                        ? 'bg-white/10 text-apple-text'
                        : 'text-apple-secondary hover:text-apple-text hover:bg-white/5'
                    }`}
                  >
                    <Layout size={10} />
                    <span className="flex-1 text-left">{layout.name}</span>
                    {layout.id === activeLayoutId && <Check size={10} className="text-apple-green" weight="bold" />}
                  </button>
                )}

                {layout.id !== 'default' && renamingId !== layout.id && (
                  <>
                    <button
                      onClick={() => { setRenamingId(layout.id); setRenameValue(layout.name) }}
                      className="p-1 rounded hover:bg-white/5 text-apple-tertiary hover:text-apple-text"
                    >
                      <PencilSimple size={8} />
                    </button>
                    <button
                      onClick={() => deleteLayout(layout.id)}
                      className="p-1 rounded hover:bg-red-500/10 text-apple-tertiary hover:text-red-400"
                    >
                      <Trash size={8} />
                    </button>
                  </>
                )}
              </div>
            ))}

            <div className="border-t border-white/[0.04] mt-1 pt-1 px-1">
              <button
                onClick={handleCreate}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-apple-secondary hover:text-apple-text hover:bg-white/5 transition-colors"
              >
                <Plus size={10} />
                New Layout
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
