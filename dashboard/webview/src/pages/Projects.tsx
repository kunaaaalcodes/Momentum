import { useStore } from '../store'
import { formatDuration } from '../utils'
import { ProgressBar } from '../components/ProgressBar'
import type { ProjectStats } from '../types'

const COLORS = ['bg-white/40', 'bg-white/30', 'bg-white/25', 'bg-white/20', 'bg-white/15']

export function Projects() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { projectStats } = data
  const maxSeconds = Math.max(...projectStats.map((p: ProjectStats) => p.totalSeconds), 1)

  return (
    <div className="max-w-4xl">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-text-primary tracking-tight">Projects</h2>
      </div>

      {projectStats.length === 0 ? (
        <div className="bg-surface-card border border-border rounded-xl p-6 text-center flex flex-col items-center gap-2">
          <p className="text-2xl opacity-40">📁</p>
          <p className="text-sm text-text-tertiary font-medium">No projects yet</p>
          <p className="text-xs text-text-tertiary/60">Open a folder and start coding</p>
        </div>
      ) : (
        <div className="space-y-2">
          {projectStats.map((project: ProjectStats, i: number) => (
            <div
              key={project.projectId}
              className="bg-surface-card border border-border rounded-xl p-3"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="min-w-0 flex-1 mr-3">
                  <h3 className="text-sm font-medium text-text-primary truncate">{project.projectName}</h3>
                  <p className="text-[11px] text-text-tertiary mt-0.5">
                    {project.sessionCount} session{project.sessionCount !== 1 ? 's' : ''}
                    {project.lastActive && ` · ${new Date(project.lastActive).toLocaleDateString()}`}
                  </p>
                </div>
                <span className="text-sm font-mono text-text-primary/80 shrink-0">
                  {formatDuration(project.totalSeconds)}
                </span>
              </div>
              <ProgressBar
                value={project.totalSeconds}
                max={maxSeconds}
                label=""
                color={COLORS[i % COLORS.length]}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
