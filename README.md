# DevPulse

**Developer Intelligence for VS Code**

Track what you accomplish, not just how long you code.

## Features

- **Automatic Session Tracking** — Detects projects, tracks active coding time, pauses when idle
- **Language & File Tracking** — See time spent per language and file
- **Weekly & Daily Analytics** — Understand your coding patterns over time
- **Focus Sessions** — Identify deep work periods
- **Git Integration** — Repository, branch, and commit stats
- **Export Reports** — Markdown, JSON, or CSV
- **Status Bar** — Live coding time at a glance
- **Privacy-First** — All data stays on your machine

## Installation

Install from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=devpulse.devpulse) or [Open VSX Registry](https://open-vsx.org/extension/devpulse/devpulse).

### From VSIX

```bash
git clone https://github.com/devpulse/devpulse.git
cd devpulse
pnpm install
pnpm build
pnpm build:webview
pnpm package
code --install-extension devpulse-1.0.0.vsix
```

## Commands

| Command | Description |
|---------|-------------|
| `DevPulse: Open Dashboard` | Open the analytics dashboard |
| `DevPulse: Export Report` | Export data as Markdown, JSON, or CSV |
| `DevPulse: Start Session` | Manually start a tracking session |
| `DevPulse: Stop Session` | Manually stop the current session |
| `DevPulse: Today's Stats` | View today's stats in a popup |
| `DevPulse: Reset Data` | Delete all tracking data |

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `devpulse.idleTimeoutMinutes` | `5` | Minutes before tracking pauses |
| `devpulse.enabled` | `true` | Enable or disable tracking |
| `devpulse.autoStartTracking` | `true` | Auto-start tracking on launch |
| `devpulse.notificationsEnabled` | `true` | Show session notifications |
| `devpulse.statusBarAlignment` | `left` | Status bar position |

## Architecture

```
VS Code Events  →  Event Bus  →  Trackers  →  SQLite  →  Analytics  →  Dashboard
                                                                    →  Status Bar
                                                                    →  Export
```

Built with:
- **TypeScript** — VS Code Extension API
- **SQLite** — Local persistence via better-sqlite3
- **React + Vite** — Dashboard webview
- **Recharts** — Charts
- **Tailwind CSS** — Styling
- **Zustand** — State management

## Development

```bash
pnpm install
pnpm dev          # Watch mode for extension
pnpm build:webview # Build dashboard
pnpm test         # Run tests
pnpm lint         # Lint code
```

## Roadmap

### v1.0 — Activity Tracking & Analytics
- Automatic session/project detection
- Daily & weekly analytics dashboard
- Git integration
- Export reports

### v1.5 — Deeper Insights
- Work journal
- Advanced charts
- Productivity score
- Achievements

### v2.0 — AI Features
- AI daily summaries
- AI commit suggestions
- AI weekly review

### v3.0 — Cloud
- Optional cloud sync
- Team analytics
- Web dashboard

## License

MIT