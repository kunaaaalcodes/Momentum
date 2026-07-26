import { useState, useEffect, useRef, useCallback } from 'react'
import { useStore } from '../store'
import {
  Target, Plus, DotsThree, CheckCircle, Circle, Play,
  Star, FolderSimple, TrashSimple,
  Fire, Sparkle, Timer, GitBranch, ArrowRight,
  ListChecks, Flag,
} from '@phosphor-icons/react'

type Priority = 'critical' | 'high' | 'medium' | 'low'
type TaskStatus = 'not-started' | 'in-progress' | 'completed' | 'blocked'

interface Task {
  id: string
  title: string
  priority: Priority
  status: TaskStatus
  project: string
  branch?: string
  durationMin: number
  pinned: boolean
  createdAt: number
  completedAt?: number
}

const PRIORITY_CONFIG: Record<Priority, { color: string; label: string }> = {
  critical: { color: '#FF453A', label: 'Critical' },
  high: { color: '#FF9F0A', label: 'High' },
  medium: { color: '#0A84FF', label: 'Medium' },
  low: { color: '#8E8E93', label: 'Low' },
}

const STATUS_CONFIG: Record<TaskStatus, { label: string; icon: typeof Circle }> = {
  'not-started': { label: 'Not Started', icon: Circle },
  'in-progress': { label: 'In Progress', icon: Play },
  'completed': { label: 'Completed', icon: CheckCircle },
  'blocked': { label: 'Blocked', icon: Flag },
}

type FilterKey = 'today' | 'pinned' | 'project' | 'completed' | 'all'

const COACH_MESSAGES = [
  'Finish your current task before switching projects to maintain flow.',
  'Completing this mission will increase your Momentum Streak.',
  'You\'re 2 tasks away from today\'s goal. Keep going!',
  'Deep focus sessions > scattered context switching.',
  'Small wins build momentum. Check off that next task.',
]

function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}

function getDefaultTasks(): Task[] {
  return [
    { id: generateId(), title: 'Fix Hero Dashboard', priority: 'high', status: 'in-progress', project: 'Momentum', branch: 'feature/dashboard-ui', durationMin: 45, pinned: true, createdAt: Date.now() - 7200000 },
    { id: generateId(), title: 'Implement TODO Widget', priority: 'medium', status: 'not-started', project: 'Momentum', branch: 'feature/tasks', durationMin: 25, pinned: false, createdAt: Date.now() - 3600000 },
    { id: generateId(), title: 'Review Pull Request #42', priority: 'high', status: 'not-started', project: 'Repository', branch: 'main', durationMin: 15, pinned: false, createdAt: Date.now() - 1800000 },
  ]
}

function formatDuration(min: number): string {
  if (min >= 60) { const h = Math.floor(min / 60); return `${h}h ${min % 60}m` }
  return `${min}m`
}

function formatTime(d: Date): string {
  const h = d.getHours() % 12 || 12; const m = String(d.getMinutes()).padStart(2, '0')
  return `${h}:${m} ${d.getHours() < 12 ? 'AM' : 'PM'}`
}

function CheckAnimated({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  const [anim, setAnim] = useState(false)
  return (
    <button
      onClick={() => { setAnim(true); setTimeout(() => { onChange(); setAnim(false) }, 150) }}
      className="shrink-0 transition-all duration-200 hover:scale-110"
      style={{ color: checked ? '#34C759' : '#48484A' }}
    >
      {checked ? (
        <CheckCircle size={18} weight="fill" className={anim ? 'scale-90' : ''} style={{ transition: 'transform 0.15s cubic-bezier(0.16, 1, 0.3, 1)' }} />
      ) : (
        <Circle size={18} className="group-hover:text-[#636366]" style={{ transition: 'color 0.2s' }} />
      )}
    </button>
  )
}

function ProgressBar({ value, max, color = '#34C759' }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0
  return (
    <div className="h-[3px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
      <div
        className="h-full rounded-full"
        style={{
          width: `${pct}%`,
          background: color,
          transition: 'width 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />
    </div>
  )
}

function XPBadge({ xp, animate = true }: { xp: number; animate?: boolean }) {
  const [count, setCount] = useState(animate ? 0 : xp)
  useEffect(() => {
    if (!animate) { setCount(xp); return }
    const from = 0; const dur = 1200; const s = performance.now()
    const raf = requestAnimationFrame(function fn(t) {
      const p = Math.min((t - s) / dur, 1); const e = 1 - Math.pow(1 - p, 3)
      setCount(Math.round(from + (xp - from) * e))
      if (p < 1) requestAnimationFrame(fn)
    })
    return () => cancelAnimationFrame(raf)
  }, [xp, animate])

  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: 'rgba(52,199,89,0.08)', border: '1px solid rgba(52,199,89,0.15)' }}>
      <Fire size={10} weight="fill" style={{ color: '#34C759' }} />
      <span className="text-[10px] font-bold text-[#34C759] tabular-nums">+{count} XP</span>
    </div>
  )
}

function AddTaskForm({ onAdd, onCancel }: { onAdd: (t: Partial<Task>) => void; onCancel: () => void }) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [duration, setDuration] = useState('25')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  return (
    <div className="rounded-2xl p-3 mb-2 animate-fade-in" style={{ background: '#0A0A0A', border: '1px solid rgba(255,255,255,0.06)' }}>
      <input
        ref={inputRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What are you building?"
        className="w-full bg-transparent text-sm text-white placeholder-[#48484A] outline-none mb-2"
        onKeyDown={(e) => { if (e.key === 'Enter' && title.trim()) { onAdd({ title: title.trim(), priority, durationMin: parseInt(duration) || 25 }); setTitle('') } }}
      />
      <div className="flex items-center gap-2">
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          className="text-[10px] bg-white/5 rounded-lg px-2 py-1 text-[#A1A1AA] outline-none border border-white/[0.04]"
        >
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <input
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          type="number" min="1" max="480"
          className="w-14 text-[10px] bg-white/5 rounded-lg px-2 py-1 text-[#A1A1AA] outline-none border border-white/[0.04]"
        />
        <span className="text-[10px] text-[#636366]">min</span>
        <div className="flex-1" />
        <button onClick={onCancel} className="text-[10px] text-[#636366] px-2 py-1 rounded-lg hover:bg-white/5 transition-colors">Cancel</button>
        <button
          onClick={() => { if (title.trim()) { onAdd({ title: title.trim(), priority, durationMin: parseInt(duration) || 25 }); setTitle('') } }}
          className="text-[10px] font-semibold text-white px-3 py-1 rounded-lg transition-colors"
          style={{ background: 'rgba(52,199,89,0.15)', color: '#34C759' }}
        >Add</button>
      </div>
    </div>
  )
}

function FocusMode({ task, onClose }: { task: Task; onClose: () => void }) {
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    const interval = setInterval(() => setElapsed((p) => p + 1), 1000)
    return () => clearInterval(interval)
  }, [])

  const totalSec = elapsed
  const remainingSec = Math.max(0, task.durationMin * 60 - totalSec)
  const pct = Math.min((totalSec / (task.durationMin * 60)) * 100, 100)
  const startTime = formatTime(new Date(Date.now() - totalSec * 1000))
  const elapsedStr = `${Math.floor(totalSec / 60)}m ${totalSec % 60}s`
  const remainStr = `${Math.floor(remainingSec / 60)}m ${remainingSec % 60}s`

  const SIZE = 160; const R = 68; const SW = 10; const c = SIZE / 2
  const circ = 2 * Math.PI * R; const off = circ - (circ * pct) / 100

  return (
    <div className="rounded-2xl p-5 mb-3 animate-fade-in" style={{ background: '#0A0A0A', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Target size={14} weight="fill" style={{ color: '#34C759' }} />
          <span className="text-[10px] font-semibold text-[#636366] uppercase tracking-[0.06em]">Current Mission</span>
        </div>
        <button onClick={onClose} className="text-[10px] text-[#636366] px-2 py-1 rounded-lg hover:bg-white/5">Close</button>
      </div>
      <p className="text-sm font-semibold text-white mb-3">{task.title}</p>

      <div className="flex items-center gap-6 mb-3">
        <div className="space-y-0.5">
          <p className="text-[9px] text-[#48484A] font-semibold uppercase tracking-[0.08em]">Started</p>
          <p className="text-[12px] text-white font-medium tabular-nums">{startTime}</p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[9px] text-[#48484A] font-semibold uppercase tracking-[0.08em]">Elapsed</p>
          <p className="text-[12px] text-white font-medium tabular-nums">{elapsedStr}</p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[9px] text-[#48484A] font-semibold uppercase tracking-[0.08em]">Remaining</p>
          <p className="text-[12px] text-white font-medium tabular-nums">{remainStr}</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
          <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="-rotate-90">
            <circle cx={c} cy={c} r={R} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={SW} />
            <circle
              cx={c} cy={c} r={R}
              fill="none" stroke="#34C759" strokeWidth={SW} strokeLinecap="round"
              strokeDasharray={circ} strokeDashoffset={off}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[28px] font-bold text-white tabular-nums leading-none">{Math.round(pct)}</span>
            <span className="text-[8px] text-[#636366] font-semibold uppercase tracking-[0.08em]">%</span>
          </div>
        </div>
        <div className="flex-1 space-y-2">
          <ProgressBar value={pct} max={100} />
          <p className="text-[10px] text-[#636366]">{elapsedStr} elapsed · {remainStr} remaining</p>
        </div>
      </div>
    </div>
  )
}

export function MissionWidget() {
  const storeData = useStore((s) => s.data)
  const workspaceInfo = storeData?.workspaceInfo
  const currentBranch = workspaceInfo?.currentBranch || ''

  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem('momentum-missions')
      return saved ? JSON.parse(saved) : getDefaultTasks()
    } catch { return getDefaultTasks() }
  })
  const [filter, setFilter] = useState<FilterKey>('today')
  const [showNew, setShowNew] = useState(false)
  const [focusTask, setFocusTask] = useState<Task | null>(null)
  const [coachIdx] = useState(() => Math.floor(Math.random() * COACH_MESSAGES.length))

  useEffect(() => {
    localStorage.setItem('momentum-missions', JSON.stringify(tasks))
  }, [tasks])

  const addTask = useCallback((partial: Partial<Task>) => {
    const task: Task = {
      id: generateId(),
      title: partial.title || 'New Task',
      priority: partial.priority || 'medium',
      status: 'not-started',
      project: partial.project || 'Momentum',
      branch: partial.branch || currentBranch,
      durationMin: partial.durationMin || 25,
      pinned: false,
      createdAt: Date.now(),
    }
    setTasks((prev) => [task, ...prev])
    setShowNew(false)
  }, [])

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) => prev.map((t) => {
      if (t.id !== id) return t
      const completed = t.status === 'completed'
      return { ...t, status: completed ? 'not-started' as const : 'completed' as const, completedAt: completed ? undefined : Date.now() }
    }))
  }, [])

  const setStatus = useCallback((id: string, status: TaskStatus) => {
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, status, completedAt: status === 'completed' ? Date.now() : t.completedAt } : t))
  }, [])

  const togglePin = useCallback((id: string) => {
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, pinned: !t.pinned } : t))
  }, [])

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const deleteAllCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((t) => t.status !== 'completed'))
  }, [])

  const total = tasks.filter((t) => t.status !== 'completed').length + tasks.filter((t) => t.status === 'completed').length
  const completed = tasks.filter((t) => t.status === 'completed').length
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0
  const xp = completed * 40

  const filtered = tasks.filter((t) => {
    if (filter === 'pinned') return t.pinned
    if (filter === 'completed') return t.status === 'completed'
    if (filter === 'project') return t.project === 'Momentum'
    return true
  })

  const sorted = [...filtered].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1
    if (!a.pinned && b.pinned) return 1
    if (a.status === 'in-progress' && b.status !== 'in-progress') return -1
    if (a.status !== 'in-progress' && b.status === 'in-progress') return 1
    if (a.status === 'completed' && b.status !== 'completed') return 1
    if (a.status !== 'completed' && b.status === 'completed') return -1
    return b.createdAt - a.createdAt
  })

  return (
    <div className="rounded-[24px] p-5 h-full overflow-hidden flex flex-col" style={{ background: '#050505', border: '1px solid rgba(255,255,255,0.05)' }}>
      <div className="absolute inset-0 pointer-events-none opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: '200px 200px',
        }}
      />

      <div className="relative shrink-0">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Target size={15} weight="fill" style={{ color: '#34C759' }} />
            <h3 className="text-[13px] font-bold tracking-tight text-white">Today&apos;s Mission</h3>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowNew(!showNew)}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-150 hover:bg-white/5"
              style={{ color: showNew ? '#34C759' : '#636366' }}
            >
              <Plus size={14} weight="bold" />
            </button>
            <button
              onClick={deleteAllCompleted}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#636366] hover:text-white hover:bg-white/5 transition-all duration-150"
              title="Clear completed"
            >
              <DotsThree size={14} weight="bold" />
            </button>
          </div>
        </div>
        <p className="text-[11px] text-[#48484A] mb-3">Build momentum one task at a time.</p>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1">
            <ProgressBar value={completed} max={total || 1} />
          </div>
          <span className="text-[10px] text-[#636366] font-medium tabular-nums shrink-0">{completed} of {total}</span>
          <XPBadge xp={xp} animate={completed > 0} />
        </div>

          <div className="flex items-center gap-1 mb-3 overflow-x-auto">
          {(['all', 'today', 'pinned', 'project', 'completed'] as FilterKey[]).map((f) => {
            const active = filter === f
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="text-[10px] font-semibold px-2.5 py-1 rounded-lg transition-all duration-150 capitalize whitespace-nowrap"
                style={{
                  background: active ? 'rgba(255,255,255,0.06)' : 'transparent',
                  color: active ? '#fff' : '#48484A',
                }}
              >
                {f === 'project' ? 'Momentum' : f}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0 space-y-1.5 relative">
        {showNew && <AddTaskForm onAdd={addTask} onCancel={() => setShowNew(false)} />}

        {focusTask && <FocusMode task={focusTask} onClose={() => setFocusTask(null)} />}

        {sorted.length === 0 && !showNew ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <ListChecks size={28} style={{ color: '#48484A' }} className="mb-3" />
            <p className="text-[13px] text-[#636366] font-medium">Ready for your next mission.</p>
            <p className="text-[11px] text-[#48484A] mt-1 mb-4">Take on a new challenge and build momentum.</p>
            <button
              onClick={() => setShowNew(true)}
              className="flex items-center gap-1.5 text-[11px] font-semibold px-4 py-2 rounded-xl transition-all duration-150 hover:scale-105"
              style={{ background: 'rgba(52,199,89,0.1)', color: '#34C759', border: '1px solid rgba(52,199,89,0.15)' }}
            >
              <Plus size={12} weight="bold" />
              Create Mission
            </button>
          </div>
        ) : (
          sorted.map((task) => {
            const pc = PRIORITY_CONFIG[task.priority]
            const sc = STATUS_CONFIG[task.status]
            const StatusIcon = sc.icon
            return (
              <div
                key={task.id}
                className="group rounded-2xl px-3 py-2.5 transition-all duration-150 hover:scale-[1.01] cursor-default relative overflow-hidden"
                style={{
                  background: task.status === 'completed' ? 'rgba(52,199,89,0.03)' : '#0A0A0A',
                  border: '1px solid rgba(255,255,255,0.04)',
                  opacity: task.status === 'completed' ? 0.6 : 1,
                }}
              >
                <div className="flex items-start gap-2.5">
                  <CheckAnimated checked={task.status === 'completed'} onChange={() => toggleTask(task.id)} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-[12px] font-semibold text-white leading-snug truncate" style={{ textDecoration: task.status === 'completed' ? 'line-through' : 'none' }}>
                        {task.title}
                      </p>
                      <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: pc.color }} title={pc.label} />
                    </div>

                    <div className="flex items-center gap-2.5 mt-1">
                      <span className="flex items-center gap-1 text-[9px] text-[#48484A]">
                        <Timer size={9} />
                        {formatDuration(task.durationMin)}
                      </span>
                      <span className="flex items-center gap-1 text-[9px] text-[#48484A]">
                        <FolderSimple size={9} />
                        {task.project}
                      </span>
                      {task.branch && (
                        <span className="flex items-center gap-1 text-[9px] text-[#48484A] max-w-[100px] truncate" style={{ fontFamily: 'ui-monospace, SFMono-Regular, SF Mono, Menlo, monospace' }}>
                          <GitBranch size={9} />
                          {task.branch}
                        </span>
                      )}
                      {task.pinned && <Star size={8} weight="fill" style={{ color: '#FFD60A' }} />}
                    </div>

                    <div className="flex items-center gap-2 mt-1.5">
                      <StatusIcon size={9} style={{ color: task.status === 'completed' ? '#34C759' : task.status === 'in-progress' ? '#FF9F0A' : task.status === 'blocked' ? '#FF453A' : '#48484A' }} />
                      <span className="text-[9px] font-medium" style={{
                        color: task.status === 'completed' ? '#34C759' : task.status === 'in-progress' ? '#FF9F0A' : task.status === 'blocked' ? '#FF453A' : '#48484A',
                      }}>
                        {sc.label}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shrink-0">
                    {task.status !== 'completed' && (
                      <button
                        onClick={() => setFocusTask(task)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#636366] hover:text-[#34C759] hover:bg-white/5 transition-all"
                        title="Start Focus Session"
                      >
                        <Play size={11} weight="fill" />
                      </button>
                    )}
                    <button
                      onClick={() => {
                        const next: TaskStatus = task.status === 'not-started' ? 'in-progress' : task.status === 'in-progress' ? 'completed' : task.status === 'completed' ? 'not-started' : 'not-started'
                        setStatus(task.id, next)
                      }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#636366] hover:text-white hover:bg-white/5 transition-all"
                      title="Change Status"
                    >
                      <ArrowRight size={11} />
                    </button>
                    <button
                      onClick={() => togglePin(task.id)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#636366] hover:text-[#FFD60A] hover:bg-white/5 transition-all"
                      title={task.pinned ? 'Unpin' : 'Pin'}
                    >
                      <Star size={10} weight={task.pinned ? 'fill' : 'regular'} />
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#636366] hover:text-[#FF453A] hover:bg-white/5 transition-all"
                      title="Delete"
                    >
                      <TrashSimple size={10} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        )}

        {sorted.length > 0 && (
          <div className="flex items-center gap-2 pt-2 pb-1">
            <Sparkle size={10} style={{ color: '#FF9F0A' }} />
            <p className="text-[10px] text-[#48484A] italic">{COACH_MESSAGES[coachIdx]}</p>
          </div>
        )}
      </div>
    </div>
  )
}
