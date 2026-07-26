import { useRef, useState, type ReactNode } from 'react'
import { useDashboardStore } from './store'
import type { WidgetConfig, WidgetSize } from './types'
import { getWidgetDef } from './registry'
import {
  ArrowsOutSimple, X, PushPin, PushPinSlash, CaretDown, CaretRight,
  DotsSixVertical, ArrowsIn, ArrowsOut, Copy, PencilSimple,
} from '@phosphor-icons/react'

const SIZE_OPTIONS: { label: string; value: WidgetSize; cols: number }[] = [
  { label: 'Small', value: 'small', cols: 3 },
  { label: 'Medium', value: 'medium', cols: 6 },
  { label: 'Large', value: 'large', cols: 9 },
  { label: 'Full', value: 'full', cols: 12 },
]

interface WidgetWrapperProps {
  widget: WidgetConfig
  index: number
  children: ReactNode
  onDragStart: (index: number) => void
  onDragOver: (e: React.DragEvent, index: number) => void
  onDrop: (index: number) => void
}

export function WidgetWrapper({ widget, index, children, onDragStart, onDragOver, onDrop }: WidgetWrapperProps) {
  const editMode = useDashboardStore((s) => s.editMode)
  const draggedWidgetId = useDashboardStore((s) => s.draggedWidgetId)
  const contextMenu = useDashboardStore((s) => s.contextMenu)
  const setDraggedWidgetId = useDashboardStore((s) => s.setDraggedWidgetId)
  const setContextMenu = useDashboardStore((s) => s.setContextMenu)
  const resizeWidget = useDashboardStore((s) => s.resizeWidget)
  const togglePinWidget = useDashboardStore((s) => s.togglePinWidget)
  const toggleCollapseWidget = useDashboardStore((s) => s.toggleCollapseWidget)
  const toggleVisibility = useDashboardStore((s) => s.toggleVisibility)
  const duplicateWidget = useDashboardStore((s) => s.duplicateWidget)
  const removeWidget = useDashboardStore((s) => s.removeWidget)
  const moveWidget = useDashboardStore((s) => s.moveWidget)
  const setWidgetSettingsOpen = useDashboardStore((s) => s.setWidgetSettingsOpen)

  const wrapperRef = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [renameValue, setRenameValue] = useState(widget.customTitle || '')
  const def = getWidgetDef(widget.type)
  const isDragging = draggedWidgetId === widget.id

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!editMode) return
    setContextMenu({ id: widget.id, x: e.clientX, y: e.clientY })
  }

  const handleRename = () => {
    const store = useDashboardStore.getState()
    store.renameWidget(widget.id, renameValue)
    setRenaming(false)
  }

  const availableSizes = def?.sizes || ['small', 'medium']

  const showQuickActions = (editMode || isHovered) && !isDragging

  return (
    <div
      ref={wrapperRef}
      className={`
        group relative rounded-[20px] border
        transition-all duration-200
        ${widget.collapsed ? '' : ''}
        ${editMode
          ? 'border-dashed border-white/10 hover:border-white/20'
          : 'border-transparent'
        }
        ${isDragging ? 'opacity-50 scale-[0.98]' : ''}
        ${widget.visible ? '' : 'hidden'}
      `}
      draggable={editMode}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('text/plain', String(index))
        setDraggedWidgetId(widget.id)
        onDragStart(index)
      }}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        onDragOver(e, index)
      }}
      onDragEnd={() => {
        setDraggedWidgetId(null)
      }}
      onDrop={(e) => {
        e.preventDefault()
        onDrop(index)
        setDraggedWidgetId(null)
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onContextMenu={handleContextMenu}
    >

      {editMode && (
        <div className="absolute -top-3 -left-3 z-20 flex items-center gap-1">
          <div
            className="w-6 h-6 rounded-full bg-apple-bg border border-white/10 flex items-center justify-center cursor-grab active:cursor-grabbing hover:border-white/30 transition-colors"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = 'move'
              e.dataTransfer.setData('text/plain', String(index))
              setDraggedWidgetId(widget.id)
              onDragStart(index)
            }}
          >
            <DotsSixVertical size={10} className="text-apple-tertiary" />
          </div>
        </div>
      )}

      {showQuickActions && (
        <div className={`
          absolute top-3 right-3 z-20 flex items-center gap-1
          transition-all duration-200
          ${editMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
        `}>
          <button
            onClick={() => toggleCollapseWidget(widget.id)}
            className="w-6 h-6 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
            title={widget.collapsed ? 'Expand' : 'Collapse'}
          >
            {widget.collapsed
              ? <CaretRight size={10} className="text-apple-tertiary" />
              : <CaretDown size={10} className="text-apple-tertiary" />
            }
          </button>
          <button
            onClick={() => togglePinWidget(widget.id)}
            className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${widget.pinned ? 'bg-apple-blue/20 text-apple-blue' : 'bg-white/5 hover:bg-white/10 text-apple-tertiary'}`}
            title={widget.pinned ? 'Unpin' : 'Pin'}
          >
            {widget.pinned ? <PushPin size={10} weight="fill" /> : <PushPinSlash size={10} />}
          </button>
          {editMode && (
            <button
              onClick={() => removeWidget(widget.id)}
              className="w-6 h-6 rounded-lg bg-white/5 hover:bg-red-500/20 flex items-center justify-center transition-colors text-apple-tertiary hover:text-red-400"
              title="Remove"
            >
              <X size={10} />
            </button>
          )}
        </div>
      )}

      {widget.pinned && editMode && (
        <div className="absolute top-3 left-12 z-20">
          <PushPin size={10} className="text-apple-blue" weight="fill" />
        </div>
      )}

      {(renaming || widget.customTitle) && editMode && (
        <div className="px-5 pt-4 pb-0">
          {renaming ? (
            <input
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onBlur={handleRename}
              onKeyDown={(e) => e.key === 'Enter' && handleRename()}
              className="text-xs font-semibold tracking-wider uppercase bg-transparent border-b border-white/20 text-apple-text outline-none w-full"
              placeholder="Widget title"
            />
          ) : (
            <button
              onClick={() => { setRenaming(true); setRenameValue(widget.customTitle || '') }}
              className="flex items-center gap-1 text-xs font-semibold tracking-wider uppercase text-apple-secondary hover:text-apple-text transition-colors"
            >
              {widget.customTitle}
              <PencilSimple size={8} className="opacity-0 group-hover:opacity-100" />
            </button>
          )}
        </div>
      )}

      <div className={widget.collapsed ? 'hidden' : ''}>
        {children}
      </div>

      {widget.collapsed && (
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-xs text-apple-tertiary">{def?.name || widget.type}</span>
          <span className="text-2xs text-apple-tertiary">Collapsed</span>
        </div>
      )}

      {editMode && (
        <div className={`
          absolute -bottom-3 right-3 z-20 flex items-center gap-0.5
          bg-surface-card border border-white/10 rounded-lg px-1 py-0.5
          opacity-0 group-hover:opacity-100 transition-opacity
        `}>
          {SIZE_OPTIONS.filter((s) => availableSizes.includes(s.value)).map((opt) => (
            <button
              key={opt.value}
              onClick={() => resizeWidget(widget.id, opt.value)}
              className={`px-1.5 py-0.5 text-2xs rounded transition-colors ${
                widget.size === opt.value
                  ? 'bg-white/10 text-apple-text font-medium'
                  : 'text-apple-tertiary hover:text-apple-text hover:bg-white/5'
              }`}
              title={`${opt.label} (${opt.cols} cols)`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {contextMenu?.id === widget.id && editMode && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setContextMenu(null)}
          />
          <div
            className="fixed z-40 min-w-[160px] bg-surface-card border border-white/10 rounded-xl py-1 shadow-2xl animate-scale-in"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            {[
              { label: 'Rename', icon: PencilSimple, action: () => { setRenaming(true); setRenameValue(widget.customTitle || ''); setContextMenu(null) } },
              ...availableSizes.map((s) => ({
                label: `Resize → ${s.charAt(0).toUpperCase() + s.slice(1)}`,
                icon: s === 'small' ? ArrowsIn : s === 'full' ? ArrowsOut : ArrowsOutSimple,
                action: () => resizeWidget(widget.id, s),
              })),
              { label: widget.pinned ? 'Unpin' : 'Pin', icon: PushPin, action: () => togglePinWidget(widget.id) },
              { label: 'Duplicate', icon: Copy, action: () => duplicateWidget(widget.id) },
              { label: 'Hide', icon: X, action: () => toggleVisibility(widget.id) },
              { label: 'Delete', icon: X, action: () => removeWidget(widget.id), danger: true },
            ].map((item, i) => (
              <button
                key={i}
                onClick={item.action}
                className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs transition-colors ${
                  item.danger
                    ? 'text-red-400 hover:bg-red-500/10'
                    : 'text-apple-text hover:bg-white/5'
                }`}
              >
                <item.icon size={12} />
                {item.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
