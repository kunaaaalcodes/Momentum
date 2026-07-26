import { useCallback, useRef, useState } from 'react'
import { useDashboardStore } from './store'
import { WidgetWrapper } from './WidgetWrapper'
import { WidgetRenderer } from './registry'
import { EmptyDashboard } from './EmptyDashboard'
import { EditToolbar } from './EditToolbar'
import { WidgetLibrary } from './WidgetLibrary'
import { LayoutProfile } from './LayoutProfile'
import { SIZE_COLUMNS, type WidgetSize } from './types'

import { useStore } from '../store'

function hashCode(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash |= 0
  }
  return Math.abs(hash)
}

const SIZE_HEIGHTS: Record<WidgetSize, string> = {
  small: 'min-h-[180px]',
  medium: 'min-h-[260px]',
  large: 'min-h-[380px]',
  full: 'min-h-[260px]',
}

export function DashboardGrid() {
  const data = useStore((s) => s.data)
  const editMode = useDashboardStore((s) => s.editMode)
  const addWidgetOpen = useDashboardStore((s) => s.addWidgetOpen)
  const layouts = useDashboardStore((s) => s.layouts)
  const activeLayoutId = useDashboardStore((s) => s.activeLayoutId)
  const moveWidget = useDashboardStore((s) => s.moveWidget)
  const setEditMode = useDashboardStore((s) => s.setEditMode)
  const setAddWidgetOpen = useDashboardStore((s) => s.setAddWidgetOpen)
  const addWidget = useDashboardStore((s) => s.addWidget)

  const activeLayout = layouts.find((l) => l.id === activeLayoutId) || layouts[0]
  const visibleWidgets = activeLayout.widgets.filter((w) => w.visible)
  const pinnedWidgets = visibleWidgets.filter((w) => w.pinned)
  const unpinnedWidgets = visibleWidgets.filter((w) => !w.pinned)

  const dragIndexRef = useRef<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)

  const handleDragStart = useCallback((_index: number) => {
    dragIndexRef.current = _index
  }, [])

  const handleDragOver = useCallback((_e: React.DragEvent, index: number) => {
    setOverIndex(index)
  }, [])

  const handleDrop = useCallback((index: number) => {
    if (dragIndexRef.current !== null && dragIndexRef.current !== index) {
      moveWidget(dragIndexRef.current, index)
    }
    dragIndexRef.current = null
    setOverIndex(null)
  }, [moveWidget])

  const projectName = data?.workspaceInfo?.projectName || ''

  if (visibleWidgets.length === 0 && !editMode) {
    return (
      <div className="px-4 lg:px-6 pt-5 pb-10 max-w-[1600px] mx-auto animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold tracking-tight">{projectName || 'Dashboard'}</h1>
            <p className="text-sm text-apple-secondary mt-0.5">Your personalized developer workspace</p>
          </div>
          <div className="flex items-center gap-2">
            <LayoutProfile />
            <EditToolbar />
          </div>
        </div>
        <EmptyDashboard onAddWidget={() => setAddWidgetOpen(true)} />
      </div>
    )
  }

  const allWidgets = [...pinnedWidgets, ...unpinnedWidgets]

  return (
    <div className="px-4 lg:px-6 pt-5 pb-10 max-w-[1600px] mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">{projectName || 'Dashboard'}</h1>
          {editMode && (
            <p className="text-xs text-apple-tertiary mt-0.5">Drag widgets to reorder · use handles to resize · right-click for options</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <LayoutProfile />
          <EditToolbar />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 auto-rows-auto">
        {allWidgets.map((widget, displayIndex) => {
          const actualIndex = activeLayout.widgets.indexOf(widget)
          const cols = SIZE_COLUMNS[widget.size] || 3
          const isDragOver = overIndex === actualIndex && dragIndexRef.current !== actualIndex

          return (
            <div
              key={widget.id}
              className={`
                col-span-12
                ${cols >= 12 ? 'md:col-span-12' : ''}
                ${cols >= 9 && cols < 12 ? 'md:col-span-9' : ''}
                ${cols >= 6 && cols < 9 ? 'md:col-span-6' : ''}
                ${cols >= 3 && cols < 6 ? 'md:col-span-3' : ''}
                ${cols === 2 ? 'md:col-span-2' : ''}
                ${cols === 1 ? 'md:col-span-1' : ''}
                ${widget.pinned ? 'order-first' : ''}
                transition-all duration-300 ease-out
                ${isDragOver ? 'translate-y-1 opacity-60' : ''}
                ${SIZE_HEIGHTS[widget.size]}
              `}
            >
              <WidgetWrapper
                widget={widget}
                index={actualIndex}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                <WidgetRenderer type={widget.type} />
              </WidgetWrapper>
            </div>
          )
        })}

        {editMode && (
          <div
            className="col-span-12 md:col-span-3 min-h-[120px] rounded-[20px] border-2 border-dashed border-white/5 hover:border-white/20 flex items-center justify-center cursor-pointer transition-colors bg-white/[0.01]"
            onClick={() => setAddWidgetOpen(true)}
          >
            <div className="text-center">
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-2">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1v12M1 7h12" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <p className="text-xs text-apple-tertiary">Add Widget</p>
            </div>
          </div>
        )}
      </div>

      {addWidgetOpen && <WidgetLibrary />}
    </div>
  )
}
