import { useState, useMemo, useRef, useEffect } from 'react'
import { useDashboardStore } from './store'
import { WIDGET_REGISTRY } from './registry'
import { WIDGET_CATEGORIES, type WidgetCategory, SIZE_COLUMNS, type WidgetSize } from './types'
import { X, MagnifyingGlass } from '@phosphor-icons/react'

const CATEGORY_ICONS: Record<string, string> = {
  lightning: '⚡',
  target: '🎯',
  'git-branch': '🔀',
  folder: '📁',
  sparkle: '✨',
  code: '💻',
  monitor: '🖥',
  terminal: '⌨️',
  'projector-screen': '📊',
}

function getCategoryIcon(cat: WidgetCategory): string {
  const found = WIDGET_CATEGORIES.find((c) => c.value === cat)
  return CATEGORY_ICONS[found?.icon || ''] || '📦'
}

export function WidgetLibrary() {
  const setAddWidgetOpen = useDashboardStore((s) => s.setAddWidgetOpen)
  const addWidget = useDashboardStore((s) => s.addWidget)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<WidgetCategory | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const filtered = useMemo(() => {
    let list = WIDGET_REGISTRY
    if (selectedCategory) {
      list = list.filter((w) => w.category === selectedCategory)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (w) =>
          w.name.toLowerCase().includes(q) ||
          w.description.toLowerCase().includes(q) ||
          w.type.toLowerCase().includes(q),
      )
    }
    return list
  }, [search, selectedCategory])

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] animate-fade-in">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setAddWidgetOpen(false)} />

      <div className="relative z-10 w-full max-w-[520px] bg-surface-card border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.04]">
          <MagnifyingGlass size={14} className="text-apple-tertiary shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search widgets..."
            className="flex-1 bg-transparent text-sm text-apple-text outline-none placeholder:text-apple-tertiary"
            onKeyDown={(e) => {
              if (e.key === 'Escape') setAddWidgetOpen(false)
              if (e.key === 'Enter' && filtered.length === 1) {
                addWidget(filtered[0].type, filtered[0].defaultSize)
              }
            }}
          />
          <button
            onClick={() => setAddWidgetOpen(false)}
            className="w-6 h-6 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <X size={10} className="text-apple-tertiary" />
          </button>
        </div>

        <div className="flex gap-1 px-4 py-2 border-b border-white/[0.04] overflow-x-auto scrollbar-thin">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`shrink-0 px-2.5 py-1 rounded-lg text-2xs font-medium transition-colors ${
              !selectedCategory ? 'bg-white/10 text-apple-text' : 'text-apple-tertiary hover:text-apple-text hover:bg-white/5'
            }`}
          >
            All
          </button>
          {WIDGET_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value === selectedCategory ? null : cat.value)}
              className={`shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-lg text-2xs font-medium transition-colors ${
                selectedCategory === cat.value
                  ? 'bg-white/10 text-apple-text'
                  : 'text-apple-tertiary hover:text-apple-text hover:bg-white/5'
              }`}
            >
              <span>{getCategoryIcon(cat.value)}</span>
              {cat.label}
            </button>
          ))}
        </div>

        <div className="max-h-[320px] overflow-y-auto p-2 space-y-0.5 scrollbar-thin">
          {filtered.length === 0 && (
            <div className="py-8 text-center">
              <p className="text-sm text-apple-tertiary">No widgets found</p>
              <p className="text-2xs text-apple-tertiary mt-1">Try a different search term</p>
            </div>
          )}
          {filtered.map((def) => (
            <button
              key={def.type}
              onClick={() => addWidget(def.type, def.defaultSize)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.03] transition-colors text-left group"
            >
              <div className="w-8 h-8 rounded-xl bg-white/[0.04] flex items-center justify-center shrink-0 group-hover:bg-white/[0.06] transition-colors">
                <span className="text-sm">{getCategoryIcon(def.category)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-apple-text">{def.name}</p>
                <p className="text-2xs text-apple-tertiary truncate">{def.description}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-2xs text-apple-tertiary bg-white/[0.04] px-1.5 py-0.5 rounded">
                  {SIZE_COLUMNS[def.defaultSize]} cols
                </span>
              </div>
              <div className="w-6 h-6 rounded-lg bg-apple-green/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M2 5h6M5 2v6" stroke="#34C759" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
            </button>
          ))}
        </div>

        <div className="px-4 py-2.5 border-t border-white/[0.04] flex items-center justify-between">
          <span className="text-2xs text-apple-tertiary">{filtered.length} widget{filtered.length !== 1 ? 's' : ''}</span>
          <span className="text-2xs text-apple-tertiary">Press <kbd className="px-1 py-0.5 rounded bg-white/5 text-2xs">Esc</kbd> to close</span>
        </div>
      </div>
    </div>
  )
}
