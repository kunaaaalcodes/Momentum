import * as path from 'path'
import { logger } from '../core/Logger'

const LANGUAGE_MAP: Record<string, string> = {
  ts: 'TypeScript',
  tsx: 'TypeScript',
  js: 'JavaScript',
  jsx: 'JavaScript',
  go: 'Go',
  py: 'Python',
  rs: 'Rust',
  rb: 'Ruby',
  java: 'Java',
  kt: 'Kotlin',
  swift: 'Swift',
  cpp: 'C++',
  c: 'C',
  cs: 'C#',
  php: 'PHP',
  html: 'HTML',
  css: 'CSS',
  scss: 'SCSS',
  less: 'Less',
  json: 'JSON',
  yaml: 'YAML',
  yml: 'YAML',
  md: 'Markdown',
  sql: 'SQL',
  sh: 'Shell',
  bash: 'Shell',
  dockerfile: 'Docker',
  tf: 'Terraform',
  vue: 'Vue',
  svelte: 'Svelte',
}

export class LanguageTracker {
  private languageTime: Map<string, number> = new Map()

  trackFile(filePath: string, languageId: string | null): string {
    const ext = path.extname(filePath).slice(1).toLowerCase()
    const language = languageId || LANGUAGE_MAP[ext] || ext || 'Unknown'

    const current = this.languageTime.get(language) || 0
    this.languageTime.set(language, current + 1)

    return language
  }

  getLanguageTime(): Map<string, number> {
    return new Map(this.languageTime)
  }

  getTopLanguages(limit = 5): { language: string; seconds: number }[] {
    return [...this.languageTime.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([language, seconds]) => ({ language, seconds }))
  }

  reset(): void {
    this.languageTime.clear()
  }
}