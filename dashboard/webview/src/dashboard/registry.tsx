import type { WidgetDefinition } from './types'
import { HeroCard } from '../components/HeroCard'
import { LiveSessionCard } from '../components/LiveSessionCard'
import { ActivityRings } from '../components/ActivityRings'
import { TodayProgress } from '../components/TodayProgress'
import { AICoachCard } from '../components/AICoachCard'
import { WorkspaceCard } from '../components/WorkspaceCard'
import { ProjectHealthCard } from '../components/ProjectHealthCard'
import { ShippingActivityCard } from '../components/ShippingActivityCard'
import { PersonalRecordsCard } from '../components/PersonalRecordsCard'
import { WeeklyProgressCard } from '../components/WeeklyProgressCard'
import { RecentSessionsCard } from '../components/RecentSessionsCard'
import { FocusCard } from '../components/FocusCard'
import { TechStackCard } from '../components/TechStackCard'
import { ConnectedToolsCard } from '../components/ConnectedToolsCard'
import { MilestonesCard } from '../components/MilestonesCard'
import { MissionWidget } from '../components/MissionWidget'

export function WidgetRenderer({ type }: { type: string }) {
  switch (type) {
    case 'hero': return <HeroCard />
    case 'live-session': return <LiveSessionCard />
    case 'activity-rings': return <ActivityRings />
    case 'today-progress': return <TodayProgress />
    case 'ai-coach': return <AICoachCard />
    case 'workspace': return <WorkspaceCard />
    case 'project-health': return <ProjectHealthCard />
    case 'shipping-activity': return <ShippingActivityCard />
    case 'personal-records': return <PersonalRecordsCard />
    case 'weekly-progress': return <WeeklyProgressCard />
    case 'recent-sessions': return <RecentSessionsCard />
    case 'focus': return <FocusCard />
    case 'tech-stack': return <TechStackCard />
    case 'connected-tools': return <ConnectedToolsCard />
    case 'milestones': return <MilestonesCard />
    case 'mission': return <MissionWidget />
    default: return null
  }
}

export const WIDGET_REGISTRY: WidgetDefinition[] = [
  {
    type: 'hero',
    name: 'Hero Dashboard',
    description: 'Premium live session overview with rings, metrics, and status',
    category: 'productivity',
    icon: 'lightning',
    defaultSize: 'full',
    sizes: ['full'],
    component: () => <HeroCard />,
  },
  {
    type: 'activity-rings',
    name: 'Activity Rings',
    description: 'Visual coding, focus, and flow activity rings',
    category: 'productivity',
    icon: 'target',
    defaultSize: 'small',
    sizes: ['small', 'medium'],
    component: () => <ActivityRings />,
    settings: [
      { key: 'showLabels', label: 'Show Labels', type: 'toggle', defaultValue: true },
    ],
  },
  {
    type: 'today-progress',
    name: 'Today\'s Progress',
    description: 'Daily goal tracking with metrics',
    category: 'productivity',
    icon: 'sun',
    defaultSize: 'small',
    sizes: ['small', 'medium'],
    component: () => <TodayProgress />,
    settings: [
      { key: 'compact', label: 'Compact Mode', type: 'toggle', defaultValue: false },
    ],
  },
  {
    type: 'live-session',
    name: 'Live Session',
    description: 'Real-time coding session stats and flow score',
    category: 'productivity',
    icon: 'lightning',
    defaultSize: 'small',
    sizes: ['small', 'medium'],
    component: () => <LiveSessionCard />,
    settings: [
      { key: 'showTimer', label: 'Show Timer', type: 'toggle', defaultValue: true },
      { key: 'showFlow', label: 'Show Flow Score', type: 'toggle', defaultValue: true },
      { key: 'showKeystrokes', label: 'Show Keystrokes', type: 'toggle', defaultValue: true },
      { key: 'compact', label: 'Compact Mode', type: 'toggle', defaultValue: false },
    ],
  },
  {
    type: 'focus',
    name: 'Focus',
    description: 'Deep work minutes, distractions, and flow state',
    category: 'focus',
    icon: 'brain',
    defaultSize: 'medium',
    sizes: ['small', 'medium', 'large'],
    component: () => <FocusCard />,
  },
  {
    type: 'ai-coach',
    name: 'AI Coach',
    description: 'Personalized productivity insights and suggestions',
    category: 'ai',
    icon: 'sparkle',
    defaultSize: 'medium',
    sizes: ['small', 'medium', 'large', 'full'],
    component: () => <AICoachCard />,
  },
  {
    type: 'workspace',
    name: 'Current Workspace',
    description: 'Active project, branch, and environment info',
    category: 'workspace',
    icon: 'folder',
    defaultSize: 'medium',
    sizes: ['small', 'medium'],
    component: () => <WorkspaceCard />,
  },
  {
    type: 'project-health',
    name: 'Project Health',
    description: 'TODO count, build status, and code quality',
    category: 'development',
    icon: 'shield',
    defaultSize: 'small',
    sizes: ['small', 'medium'],
    component: () => <ProjectHealthCard />,
  },
  {
    type: 'shipping-activity',
    name: 'Shipping Activity',
    description: 'Commits, branches, and git activity',
    category: 'git',
    icon: 'git-commit',
    defaultSize: 'small',
    sizes: ['small', 'medium'],
    component: () => <ShippingActivityCard />,
  },
  {
    type: 'personal-records',
    name: 'Personal Records',
    description: 'Your best coding stats and achievements',
    category: 'productivity',
    icon: 'star',
    defaultSize: 'small',
    sizes: ['small', 'medium'],
    component: () => <PersonalRecordsCard />,
  },
  {
    type: 'weekly-progress',
    name: 'Weekly Progress',
    description: 'Seven-day coding activity chart',
    category: 'productivity',
    icon: 'chart-bar',
    defaultSize: 'small',
    sizes: ['small', 'medium'],
    component: () => <WeeklyProgressCard />,
  },
  {
    type: 'recent-sessions',
    name: 'Recent Sessions',
    description: 'Recently completed coding sessions',
    category: 'productivity',
    icon: 'clock',
    defaultSize: 'large',
    sizes: ['small', 'medium', 'large', 'full'],
    component: () => <RecentSessionsCard />,
  },
  {
    type: 'tech-stack',
    name: 'Tech Stack',
    description: 'Detected technologies in your project',
    category: 'workspace',
    icon: 'code',
    defaultSize: 'small',
    sizes: ['small', 'medium'],
    component: () => <TechStackCard />,
  },
  {
    type: 'connected-tools',
    name: 'Connected Tools',
    description: 'Integrated services and their connection status',
    category: 'system',
    icon: 'plugs',
    defaultSize: 'medium',
    sizes: ['small', 'medium'],
    component: () => <ConnectedToolsCard />,
  },
  {
    type: 'milestones',
    name: 'Milestones',
    description: 'Achievements and unlocked milestones',
    category: 'productivity',
    icon: 'trophy',
    defaultSize: 'medium',
    sizes: ['small', 'medium', 'large'],
    component: () => <MilestonesCard />,
  },
  {
    type: 'mission',
    name: "Today's Mission",
    description: 'Task management with focus mode, priorities, and XP tracking',
    category: 'productivity',
    icon: 'target',
    defaultSize: 'large',
    sizes: ['medium', 'large', 'full'],
    component: () => <MissionWidget />,
  },
]

export function getWidgetDef(type: string): WidgetDefinition | undefined {
  return WIDGET_REGISTRY.find((w) => w.type === type)
}
