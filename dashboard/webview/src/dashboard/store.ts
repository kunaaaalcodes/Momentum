import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DashboardLayout, WidgetConfig, WidgetSize } from './types'
import { DEFAULT_LAYOUT } from './types'

interface DashboardState {
  layouts: DashboardLayout[]
  activeLayoutId: string
  editMode: boolean
  addWidgetOpen: boolean
  draggedWidgetId: string | null
  contextMenu: { id: string; x: number; y: number } | null
  widgetSettingsOpen: string | null

  setEditMode: (mode: boolean) => void
  setAddWidgetOpen: (open: boolean) => void
  setDraggedWidgetId: (id: string | null) => void
  setContextMenu: (menu: { id: string; x: number; y: number } | null) => void
  setWidgetSettingsOpen: (id: string | null) => void

  getActiveLayout: () => DashboardLayout
  getLayoutWidgets: () => WidgetConfig[]

  addWidget: (type: string, size?: WidgetSize) => void
  removeWidget: (id: string) => void
  moveWidget: (fromIndex: number, toIndex: number) => void
  resizeWidget: (id: string, size: WidgetSize) => void
  togglePinWidget: (id: string) => void
  toggleCollapseWidget: (id: string) => void
  toggleVisibility: (id: string) => void
  duplicateWidget: (id: string) => void
  renameWidget: (id: string, title: string) => void
  updateWidgetSetting: (id: string, key: string, value: unknown) => void

  createLayout: (name: string) => void
  deleteLayout: (id: string) => void
  renameLayout: (id: string, name: string) => void
  setActiveLayout: (id: string) => void

  resetLayout: () => void
  restoreDefaults: () => void
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      layouts: [DEFAULT_LAYOUT],
      activeLayoutId: 'default',
      editMode: false,
      addWidgetOpen: false,
      draggedWidgetId: null,
      contextMenu: null,
      widgetSettingsOpen: null,

      setEditMode: (mode) => set({ editMode: mode, contextMenu: null }),
      setAddWidgetOpen: (open) => set({ addWidgetOpen: open }),
      setDraggedWidgetId: (id) => set({ draggedWidgetId: id }),
      setContextMenu: (menu) => set({ contextMenu: menu }),
      setWidgetSettingsOpen: (id) => set({ widgetSettingsOpen: id, contextMenu: null }),

      getActiveLayout: () => {
        const state = get()
        return state.layouts.find((l) => l.id === state.activeLayoutId) || state.layouts[0]
      },

      getLayoutWidgets: () => {
        return get().getActiveLayout().widgets
      },

      addWidget: (type, size) => {
        const state = get()
        const layout = state.layouts.find((l) => l.id === state.activeLayoutId)
        if (!layout) return
        const widget: WidgetConfig = {
          id: generateId(),
          type,
          size: size || 'small',
          visible: true,
          pinned: false,
          collapsed: false,
          settings: {},
        }
        set({
          layouts: state.layouts.map((l) =>
            l.id === state.activeLayoutId ? { ...l, widgets: [...l.widgets, widget] } : l,
          ),
          addWidgetOpen: false,
        })
      },

      removeWidget: (id) => {
        const state = get()
        set({
          layouts: state.layouts.map((l) =>
            l.id === state.activeLayoutId
              ? { ...l, widgets: l.widgets.filter((w) => w.id !== id) }
              : l,
          ),
          contextMenu: null,
        })
      },

      moveWidget: (fromIndex, toIndex) => {
        const state = get()
        const layout = state.layouts.find((l) => l.id === state.activeLayoutId)
        if (!layout) return
        const widgets = [...layout.widgets]
        const [moved] = widgets.splice(fromIndex, 1)
        widgets.splice(toIndex, 0, moved)
        set({
          layouts: state.layouts.map((l) =>
            l.id === state.activeLayoutId ? { ...l, widgets } : l,
          ),
        })
      },

      resizeWidget: (id, size) => {
        const state = get()
        set({
          layouts: state.layouts.map((l) =>
            l.id === state.activeLayoutId
              ? { ...l, widgets: l.widgets.map((w) => (w.id === id ? { ...w, size } : w)) }
              : l,
          ),
          contextMenu: null,
        })
      },

      togglePinWidget: (id) => {
        const state = get()
        set({
          layouts: state.layouts.map((l) =>
            l.id === state.activeLayoutId
              ? {
                  ...l,
                  widgets: l.widgets.map((w) =>
                    w.id === id ? { ...w, pinned: !w.pinned } : w,
                  ),
                }
              : l,
          ),
          contextMenu: null,
        })
      },

      toggleCollapseWidget: (id) => {
        const state = get()
        set({
          layouts: state.layouts.map((l) =>
            l.id === state.activeLayoutId
              ? {
                  ...l,
                  widgets: l.widgets.map((w) =>
                    w.id === id ? { ...w, collapsed: !w.collapsed } : w,
                  ),
                }
              : l,
          ),
        })
      },

      toggleVisibility: (id) => {
        const state = get()
        set({
          layouts: state.layouts.map((l) =>
            l.id === state.activeLayoutId
              ? {
                  ...l,
                  widgets: l.widgets.map((w) =>
                    w.id === id ? { ...w, visible: !w.visible, pinned: w.pinned && false } : w,
                  ),
                }
              : l,
          ),
          contextMenu: null,
        })
      },

      duplicateWidget: (id) => {
        const state = get()
        const layout = state.layouts.find((l) => l.id === state.activeLayoutId)
        if (!layout) return
        const source = layout.widgets.find((w) => w.id === id)
        if (!source) return
        const clone: WidgetConfig = { ...source, id: generateId(), customTitle: `${source.customTitle || getWidgetName(source.type)} (Copy)` }
        set({
          layouts: state.layouts.map((l) =>
            l.id === state.activeLayoutId
              ? { ...l, widgets: [...l.widgets, clone] }
              : l,
          ),
          contextMenu: null,
        })
      },

      renameWidget: (id, title) => {
        const state = get()
        set({
          layouts: state.layouts.map((l) =>
            l.id === state.activeLayoutId
              ? {
                  ...l,
                  widgets: l.widgets.map((w) =>
                    w.id === id ? { ...w, customTitle: title } : w,
                  ),
                }
              : l,
          ),
          contextMenu: null,
        })
      },

      updateWidgetSetting: (id, key, value) => {
        const state = get()
        set({
          layouts: state.layouts.map((l) =>
            l.id === state.activeLayoutId
              ? {
                  ...l,
                  widgets: l.widgets.map((w) =>
                    w.id === id
                      ? { ...w, settings: { ...w.settings, [key]: value } }
                      : w,
                  ),
                }
              : l,
          ),
        })
      },

      createLayout: (name) => {
        const state = get()
        const layout: DashboardLayout = {
          id: generateId(),
          name,
          icon: 'layout',
          widgets: [],
        }
        set({ layouts: [...state.layouts, layout], activeLayoutId: layout.id })
      },

      deleteLayout: (id) => {
        const state = get()
        if (state.layouts.length <= 1) return
        const remaining = state.layouts.filter((l) => l.id !== id)
        const newActive = state.activeLayoutId === id ? remaining[0].id : state.activeLayoutId
        set({ layouts: remaining, activeLayoutId: newActive })
      },

      renameLayout: (id, name) => {
        const state = get()
        set({
          layouts: state.layouts.map((l) =>
            l.id === id ? { ...l, name } : l,
          ),
        })
      },

      setActiveLayout: (id) => set({ activeLayoutId: id }),

      resetLayout: () => {
        const state = get()
        set({
          layouts: state.layouts.map((l) =>
            l.id === state.activeLayoutId ? { ...DEFAULT_LAYOUT, id: l.id, name: l.name } : l,
          ),
        })
      },

      restoreDefaults: () => {
        set({ layouts: [DEFAULT_LAYOUT], activeLayoutId: 'default' })
      },
    }),
    {
      name: 'momentum-dashboard-layout',
      version: 2,
    },
  ),
)

function getWidgetName(type: string): string {
  const names: Record<string, string> = {
    'activity-rings': 'Activity Rings',
    'today-progress': "Today's Progress",
    'live-session': 'Live Session',
    'focus': 'Focus',
    'ai-coach': 'AI Coach',
    'workspace': 'Workspace',
    'project-health': 'Project Health',
    'shipping-activity': 'Shipping Activity',
    'personal-records': 'Personal Records',
    'weekly-progress': 'Weekly Progress',
    'recent-sessions': 'Recent Sessions',
    'tech-stack': 'Tech Stack',
    'connected-tools': 'Connected Tools',
    'milestones': 'Milestones',
    'mission': "Today's Mission",
  }
  return names[type] || type
}
