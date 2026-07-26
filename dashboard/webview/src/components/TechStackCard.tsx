import { useStore } from '../store'
import { Code, Cube } from '@phosphor-icons/react'
import type { FC, SVGProps } from 'react'
import {
  ReactLogo, TypescriptLogo, NextjsLogo, NodejsLogo, JavaScriptLogo,
  PythonLogo, GoLogo, RustLogo, DockerLogo, PostgresqlLogo, MongoLogo,
  RedisLogo, TailwindLogo, VueLogo, AngularLogo, ViteLogo, PrismaLogo,
  FirebaseLogo, SupabaseLogo, ExpressLogo, NestjsLogo, SvelteLogo, OpenAILogo,
  CssLogo, HtmlLogo, JavaLogo, GraphQlLogo, JestLogo, BootstrapLogo,
  MySqlLogo, SqliteLogo, RubyLogo, KotlinLogo, SwiftLogo, ESLintLogo,
  PhpLogo, CppLogo, PrettierLogo,
} from './BrandIcons'

const brandIcons: Record<string, FC<SVGProps<SVGSVGElement>>> = {
  React: ReactLogo,
  'Next.js': NextjsLogo,
  'Node.js': NodejsLogo,
  Express: ExpressLogo,
  NestJS: NestjsLogo,
  Go: GoLogo,
  Python: PythonLogo,
  Rust: RustLogo,
  Docker: DockerLogo,
  PostgreSQL: PostgresqlLogo,
  MongoDB: MongoLogo,
  Redis: RedisLogo,
  Prisma: PrismaLogo,
  Tailwind: TailwindLogo,
  TypeScript: TypescriptLogo,
  JavaScript: JavaScriptLogo,
  JS: JavaScriptLogo,
  TS: TypescriptLogo,
  Vue: VueLogo,
  Angular: AngularLogo,
  Svelte: SvelteLogo,
  Vite: ViteLogo,
  Firebase: FirebaseLogo,
  Supabase: SupabaseLogo,
  CSS: CssLogo,
  HTML: HtmlLogo,
  Java: JavaLogo,
  GraphQL: GraphQlLogo,
  Jest: JestLogo,
  Bootstrap: BootstrapLogo,
  MySQL: MySqlLogo,
  SQLite: SqliteLogo,
  Ruby: RubyLogo,
  Kotlin: KotlinLogo,
  Swift: SwiftLogo,
  ESLint: ESLintLogo,
  PHP: PhpLogo,
  'C++': CppLogo,
  Prettier: PrettierLogo,
}

const techColors: Record<string, string> = {
  React: '#61DAFB',
  'Next.js': '#E8E8E8',
  'Node.js': '#339933',
  Express: '#E8E8E8',
  NestJS: '#E0234E',
  Go: '#00ADD8',
  Python: '#3776AB',
  Rust: '#DEA584',
  Docker: '#2496ED',
  PostgreSQL: '#4169E1',
  MongoDB: '#47A248',
  Redis: '#DC382D',
  Prisma: '#2D3748',
  Tailwind: '#06B6D4',
  TypeScript: '#3178C6',
  JavaScript: '#F7DF1E',
  JS: '#F7DF1E',
  TS: '#3178C6',
  Vue: '#4FC08D',
  Angular: '#DD0031',
  Svelte: '#FF3E00',
  Vite: '#646CFF',
  Firebase: '#FFCA28',
  Supabase: '#3ECF8E',
  CSS: '#1572B6',
  HTML: '#E44D26',
  Java: '#ED8B00',
  GraphQL: '#E10098',
  Jest: '#C21325',
  Bootstrap: '#7952B3',
  MySQL: '#4479A1',
  SQLite: '#003B57',
  Ruby: '#CC342D',
  Kotlin: '#7F52FF',
  Swift: '#F05138',
  ESLint: '#4B32C3',
  PHP: '#777BB4',
  'C++': '#00599C',
  'C#': '#239120',
  Shell: '#4EAA25',
  JSON: '#292929',
  YAML: '#CB171E',
  Markdown: '#083FA1',
  SQL: '#E38C00',
  SCSS: '#C6538C',
  Less: '#1D365D',
  Terraform: '#7B42BC',
  Prettier: '#F7B93E',
  Unknown: '#8E8E93',
}

function isDarkColor(hex: string): boolean {
  const c = hex.replace('#', '')
  if (c.length < 6) return false
  const r = parseInt(c.substring(0, 2), 16)
  const g = parseInt(c.substring(2, 4), 16)
  const b = parseInt(c.substring(4, 6), 16)
  return r * 0.299 + g * 0.587 + b * 0.114 < 60
}

function getInitials(name: string): string {
  const parts = name.replace(/[.-]/g, ' ').split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

function TechIcon({ name, color }: { name: string; color: string }) {
  const Icon = brandIcons[name]
  if (Icon) {
    return <Icon width={12} height={12} className="shrink-0" />
  }
  const initials = getInitials(name)
  return (
    <div
      className="shrink-0 flex items-center justify-center rounded-[3px] font-semibold leading-none"
      style={{
        width: 12, height: 12,
        fontSize: 6,
        color,
        background: `${color}20`,
      }}
    >
      {initials}
    </div>
  )
}

export function TechStackCard() {
  const data = useStore((s) => s.data)
  if (!data) return null

  const { techStack, languageStats } = data
  const seen = new Set<string>()
  const merged: string[] = []

  for (const ls of languageStats) {
    if (!seen.has(ls.language)) {
      seen.add(ls.language)
      merged.push(ls.language)
    }
  }
  for (const tech of techStack.technologies) {
    if (!seen.has(tech)) {
      seen.add(tech)
      merged.push(tech)
    }
  }

  return (
    <div className="bg-surface-card rounded-[20px] border border-white/[0.04] p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <Cube size={14} className="text-apple-purple" weight="fill" />
        <h3 className="text-xs font-semibold tracking-wider uppercase text-apple-secondary">Tech Stack</h3>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {merged.map((tech) => {
          const raw = techColors[tech] || techColors.Unknown
          const textColor = isDarkColor(raw) ? '#E8E8E8' : raw
          return (
            <span
              key={tech}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-200 hover:scale-105"
              style={{
                background: `${raw}18`,
                color: textColor,
                border: `1px solid ${raw}30`,
              }}
            >
              <TechIcon name={tech} color={raw} />
              {tech}
            </span>
          )
        })}
      </div>

      {merged.length === 0 && (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <Code size={24} className="text-apple-tertiary mb-2" />
          <p className="text-sm text-apple-secondary">Open a project to detect technologies.</p>
        </div>
      )}
    </div>
  )
}
