import type { ComponentType } from 'react'

export type WidgetSize = 'small' | 'medium' | 'large' | 'full'

export type WidgetCategory =
  | 'productivity'
  | 'focus'
  | 'git'
  | 'workspace'
  | 'ai'
  | 'development'
  | 'system'
  | 'terminal'
  | 'projects'

export interface WidgetConfig {
  id: string
  type: string
  size: WidgetSize
  visible: boolean
  pinned: boolean
  collapsed: boolean
  settings: Record<string, unknown>
  customTitle?: string
}

export interface DashboardLayout {
  id: string
  name: string
  icon: string
  widgets: WidgetConfig[]
}

export interface WidgetSettingDef {
  key: string
  label: string
  type: 'toggle' | 'select' | 'text'
  defaultValue: unknown
  options?: { label: string; value: string }[]
}

export interface WidgetDefinition {
  type: string
  name: string
  description: string
  category: WidgetCategory
  icon: string
  defaultSize: WidgetSize
  sizes: WidgetSize[]
  component: ComponentType<{ widget: WidgetConfig }>
  settings?: WidgetSettingDef[]
}

export const WIDGET_SIZES: WidgetSize[] = ['small', 'medium', 'large', 'full']

export const SIZE_COLUMNS: Record<WidgetSize, number> = {
  small: 3,
  medium: 6,
  large: 9,
  full: 12,
}

export const WIDGET_CATEGORIES: { value: WidgetCategory; label: string; icon: string }[] = [
  { value: 'productivity', label: 'Productivity', icon: 'lightning' },
  { value: 'focus', label: 'Focus', icon: 'target' },
  { value: 'git', label: 'Git', icon: 'git-branch' },
  { value: 'workspace', label: 'Workspace', icon: 'folder' },
  { value: 'ai', label: 'AI', icon: 'sparkle' },
  { value: 'development', label: 'Development', icon: 'code' },
  { value: 'system', label: 'System', icon: 'monitor' },
  { value: 'terminal', label: 'Terminal', icon: 'terminal' },
  { value: 'projects', label: 'Projects', icon: 'projector-screen' },
]

export const DEFAULT_LAYOUT: DashboardLayout = {
  id: 'default',
  name: 'Default',
  icon: 'layout',
  widgets: [
    { id: 'hero', type: 'hero', size: 'full', visible: true, pinned: false, collapsed: false, settings: {} },
    { id: 'focus', type: 'focus', size: 'medium', visible: true, pinned: false, collapsed: false, settings: {} },
    { id: 'ai-coach', type: 'ai-coach', size: 'medium', visible: true, pinned: false, collapsed: false, settings: {} },
    { id: 'workspace', type: 'workspace', size: 'medium', visible: true, pinned: false, collapsed: false, settings: {} },
    { id: 'shipping-activity', type: 'shipping-activity', size: 'small', visible: true, pinned: false, collapsed: false, settings: {} },
    { id: 'weekly-progress', type: 'weekly-progress', size: 'small', visible: true, pinned: false, collapsed: false, settings: {} },
    { id: 'personal-records', type: 'personal-records', size: 'small', visible: true, pinned: false, collapsed: false, settings: {} },
    { id: 'tech-stack', type: 'tech-stack', size: 'small', visible: true, pinned: false, collapsed: false, settings: {} },
    { id: 'project-health', type: 'project-health', size: 'small', visible: true, pinned: false, collapsed: false, settings: {} },
    { id: 'connected-tools', type: 'connected-tools', size: 'medium', visible: true, pinned: false, collapsed: false, settings: {} },
    { id: 'recent-sessions', type: 'recent-sessions', size: 'large', visible: true, pinned: false, collapsed: false, settings: {} },
    { id: 'milestones', type: 'milestones', size: 'medium', visible: true, pinned: false, collapsed: false, settings: {} },
    { id: 'mission', type: 'mission', size: 'large', visible: true, pinned: false, collapsed: false, settings: {} },
  ],
}
