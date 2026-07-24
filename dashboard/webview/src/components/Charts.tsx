import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts'

const CHART_COLORS = ['#3178c6', '#f7df1e', '#3776ab', '#00add8', '#dea584', '#b07219', '#f34b7d']

const LANG_COLORS: Record<string, string> = {
  typescript: '#3178c6',
  javascript: '#f7df1e',
  python: '#3776ab',
  go: '#00add8',
  rust: '#dea584',
  java: '#b07219',
  c: '#555555',
  'c++': '#f34b7d',
  'c#': '#178600',
  php: '#777bb4',
  ruby: '#701516',
  swift: '#ffac45',
  kotlin: '#f18e33',
  html: '#e34f26',
  css: '#563d7c',
  shell: '#89e051',
  sql: '#e38c00',
  json: '#5c5c62',
  yaml: '#cb171e',
  markdown: '#083fa1',
}

function langColor(name: string): string {
  const key = name.toLowerCase().split(/[\s.]/).filter(Boolean)[0] ?? ''
  return LANG_COLORS[key] ?? CHART_COLORS[Math.abs(name.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % CHART_COLORS.length]
}

export function BarChartCard({ data, title, unit = 'm' }: { data: { name: string; value: number }[]; title: string; unit?: string }) {
  return (
    <div className="bg-surface-card border border-border rounded-xl p-3">
      <h3 className="text-[10px] font-semibold text-text-tertiary tracking-widest uppercase mb-2">{title}</h3>
      <ResponsiveContainer width="100%" height={130}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -16 }}>
          <XAxis dataKey="name" tick={{ fill: '#5c5c62', fontSize: 9 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#5c5c62', fontSize: 9 }} axisLine={false} tickLine={false} width={20} />
          <Tooltip contentStyle={{ background: '#0f0f0f', border: '1px solid #1a1a1a', borderRadius: '6px', fontSize: '10px', padding: '4px 8px' }} />
          <Bar dataKey="value" radius={[2, 2, 0, 0]} maxBarSize={24}>
            {data.map((entry, idx) => <Cell key={idx} fill={langColor(entry.name)} fillOpacity={0.8} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function PieChartCard({ data, title }: { data: { name: string; value: number }[]; title: string }) {
  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <div className="bg-surface-card border border-border rounded-xl p-3">
      <h3 className="text-[10px] font-semibold text-text-tertiary tracking-widest uppercase mb-2">{title}</h3>
      <div className="flex items-center gap-4">
        <ResponsiveContainer width={100} height={100}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={26} outerRadius={44} paddingAngle={2} dataKey="value" isAnimationActive animationBegin={200} animationDuration={800}>
              {data.map((entry, idx) => <Cell key={idx} fill={langColor(entry.name)} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 min-w-0 space-y-1">
          {data.slice(0, 5).map((entry, idx) => {
            const pct = total > 0 ? (entry.value / total) * 100 : 0
            return (
              <div key={entry.name} className="flex items-center gap-1.5 text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: langColor(entry.name) }} />
                <span className="text-text-primary font-medium truncate flex-1">{entry.name}</span>
                <span className="text-text-tertiary font-mono tabular-nums">{Math.round(pct)}%</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
