import { useStore } from '../store'
import { GitCommit, GitBranch, GitPullRequest, Bug, GitFork, Code, Rocket, GitMerge, Heart } from '@phosphor-icons/react'

export function ShippingActivityCard() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { shippingActivity, gitData } = data
  const s = shippingActivity

  const items = [
    { icon: GitCommit, label: 'Commits Today', value: `${s.commitsToday}`, color: '#34C759' },
    { icon: GitFork, label: 'Files Changed', value: `${s.filesChanged}`, color: '#007AFF' },
    { icon: GitPullRequest, label: 'Pull Requests', value: `${s.pullRequests}`, color: '#BF5AF2' },
    { icon: Bug, label: 'Issues Closed', value: `${s.issuesClosed}`, color: '#FF453A' },
    { icon: GitBranch, label: 'Branches Created', value: `${s.branchesCreated}`, color: '#FF9F0A' },
    { icon: Code, label: 'Code Reviews', value: `${s.codeReviews}`, color: '#5AC8FA' },
    { icon: Rocket, label: 'Deployments', value: `${s.deployments}`, color: '#FFD60A' },
  ]

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Rocket size={14} className="text-apple-orange" weight="fill" />
          <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">Shipping Activity</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <Heart size={10} className="text-apple-green" weight="fill" />
          <span className={`text-2xs font-medium ${s.repositoryHealth === 'Healthy' ? 'text-apple-green' : s.repositoryHealth === 'Modified' ? 'text-apple-orange' : 'text-apple-red'}`}>
            {s.repositoryHealth}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-4">
        {items.slice(0, 4).map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="bg-white/[0.03] rounded-xl p-2.5 text-center">
              <Icon size={14} className="mx-auto mb-1" style={{ color: item.color }} />
              <p className="text-sm font-bold tracking-tight" style={{ color: item.color }}>{item.value}</p>
              <p className="text-2xs text-apple-tertiary">{item.label}</p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        {items.slice(4).map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="text-center">
              <Icon size={11} className="mx-auto text-apple-tertiary mb-0.5" />
              <p className="text-xs font-semibold">{item.value}</p>
              <p className="text-2xs text-apple-tertiary">{item.label}</p>
            </div>
          )
        })}
      </div>

      {s.latestCommitMessage && (
        <div className="py-2 px-3 bg-white/[0.03] rounded-xl border border-white/[0.04]">
          <p className="text-2xs text-apple-tertiary mb-0.5">Latest commit</p>
          <p className="text-xs text-apple-text font-medium truncate">{s.latestCommitMessage}</p>
        </div>
      )}

      <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-white/[0.04]">
        <GitBranch size={10} className="text-apple-tertiary" />
        <span className="text-2xs text-apple-tertiary">
          {gitData.repository ?? 'No repo'} • {gitData.branch ?? '—'}
        </span>
      </div>
    </div>
  )
}
