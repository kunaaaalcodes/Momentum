import { useStore } from '../store'
import { Trophy, Lock, CheckCircle, Target, GitBranch, Flame, Calendar, Moon, Sun, Bug, Code, GithubLogo } from '@phosphor-icons/react'

const milestoneIcons: Record<string, typeof Trophy> = {
  rocket: Trophy,
  target: Target,
  'git-branch': GitBranch,
  flame: Flame,
  calendar: Calendar,
  moon: Moon,
  sun: Sun,
  bug: Bug,
  code: Code,
  github: GithubLogo,
}

export function MilestonesCard() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { milestones } = data

  const unlocked = milestones.filter(m => m.unlocked).length
  const total = milestones.length

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Trophy size={14} className="text-apple-yellow" weight="fill" />
          <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">Milestones</h3>
        </div>
        <span className="text-2xs font-medium text-apple-tertiary">{unlocked}/{total}</span>
      </div>

      <div className="space-y-1.5">
        {milestones.map((milestone) => {
          const Icon = milestoneIcons[milestone.icon] || Trophy
          const isUnlocked = milestone.unlocked

          return (
            <div
              key={milestone.id}
              className={`flex items-center gap-2.5 py-2 px-2.5 rounded-xl transition-all duration-200 ${
                isUnlocked ? 'hover:bg-white/[0.03]' : 'opacity-40'
              }`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                isUnlocked ? 'bg-[rgba(255,214,10,0.1)]' : 'bg-white/5'
              }`}>
                {isUnlocked ? (
                  <Icon size={13} style={{ color: milestone.color }} weight="fill" />
                ) : (
                  <Lock size={11} className="text-apple-tertiary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-medium ${isUnlocked ? 'text-apple-text' : 'text-apple-tertiary'}`}>
                  {milestone.title}
                </p>
                <p className="text-2xs text-apple-tertiary">{milestone.description}</p>
              </div>
              {isUnlocked && (
                <CheckCircle size={12} className="text-apple-green shrink-0" weight="fill" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
