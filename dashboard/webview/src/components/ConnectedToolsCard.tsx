import { useStore } from '../store'
import { PlugsConnected, Terminal } from '@phosphor-icons/react'
import type { FC, SVGProps } from 'react'
import { GithubLogo, GitlabLogo, BitbucketLogo, VscodeLogo, DockerLogo, PostmanLogo, VercelLogo, RailwayLogo, FirebaseLogo, SupabaseLogo, NeonLogo, OpenAILogo } from './BrandIcons'

const brandIcons: Record<string, FC<SVGProps<SVGSVGElement>>> = {
  GitHub: GithubLogo,
  GitLab: GitlabLogo,
  Bitbucket: BitbucketLogo,
  'VS Code': VscodeLogo,
  Docker: DockerLogo,
  Terminal: Terminal as unknown as FC<SVGProps<SVGSVGElement>>,
  Postman: PostmanLogo,
  Vercel: VercelLogo,
  Railway: RailwayLogo,
  Firebase: FirebaseLogo,
  Supabase: SupabaseLogo,
  Neon: NeonLogo,
  OpenAI: OpenAILogo,
}

function BrandIcon({ name, connected }: { name: string; connected: boolean }) {
  const Icon = brandIcons[name]
  if (Icon) {
    return (
      <Icon
        width={14}
        height={14}
        className={connected ? 'opacity-90' : 'opacity-30'}
      />
    )
  }
  return <span className="text-[10px] font-bold">{name.charAt(0)}</span>
}

export function ConnectedToolsCard() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { connectedTools } = data

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <PlugsConnected size={14} className="text-apple-teal" weight="fill" />
        <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">Connected Tools</h3>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {connectedTools.map((tool) => (
          <div
            key={tool.name}
            className={`flex items-center gap-2 py-1.5 px-2.5 rounded-xl transition-all duration-200 hover:bg-white/[0.03] ${
              tool.connected ? 'bg-[rgba(52,199,89,0.05)]' : 'bg-white/[0.02]'
            }`}
          >
            <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
              tool.connected ? 'bg-white/[0.06]' : 'bg-white/5'
            }`}>
              <BrandIcon name={tool.name} connected={tool.connected} />
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-medium truncate ${tool.connected ? 'text-apple-text' : 'text-apple-tertiary'}`}>
                {tool.name}
              </p>
            </div>
            <div className={`w-1.5 h-1.5 rounded-full ${
              tool.connected ? 'bg-apple-green' : 'bg-white/10'
            }`} />
          </div>
        ))}
      </div>
    </div>
  )
}
