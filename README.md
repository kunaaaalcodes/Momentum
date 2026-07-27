# Momentum

**Developer Productivity Companion for VS Code**

Track what you accomplish, not just how long you code.

## Features

- **Automatic Session Tracking** — Detects projects, tracks active coding time, pauses when idle, resumes on activity
- **Live Dashboard** — Real-time customizable dashboard with 16 widgets: session timer, activity rings, weekly progress, focus metrics, AI coach, git activity, project health, mission manager, and more
- **Language & File Tracking** — See time spent per language and file with automatic language detection (30+ languages)
- **Focus Detection** — Identifies deep work periods, tracks flow score, distractions, and context switching
- **AI Coach** — Personalized productivity insights, streak tracking, and smart suggestions
- **Git Integration** — Repository, branch, commit stats, shipping activity, and repository health
- **Workspace Insights** — Package manager, Node version, framework detection, OS info, running services
- **Mission Manager** — Task management with priorities, XP tracking, and focus mode
- **Project Health** — TODO/FIXME count, build status, test status, lint status, CI status
- **Export Reports** — Markdown, JSON, or CSV
- **Status Bar** — Live coding time at a glance
- **Personal Records & Milestones** — Best coding stats and unlockable achievements
- **Privacy-First** — All data stays on your machine via local SQLite

## Installation

```bash
git clone https://github.com/kunaaaalcodes/Momentum.git
cd momentum
pnpm install
pnpm build
pnpm build:webview
pnpm package
code --install-extension momentum-1.0.0.vsix
```

## Commands

| Command | Description |
|---------|-------------|
| `Momentum: Open Dashboard` | Open the analytics dashboard |
| `Momentum: Export Report` | Export data as Markdown, JSON, or CSV |
| `Momentum: Start Session` | Manually start a tracking session |
| `Momentum: Stop Session` | Manually stop the current session |
| `Momentum: Today's Stats` | View today's stats in a popup |
| `Momentum: Reset Data` | Delete all tracking data |

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `momentum.idleTimeoutMinutes` | `5` | Minutes before tracking pauses |
| `momentum.enabled` | `true` | Enable or disable tracking |
| `momentum.autoStartTracking` | `true` | Auto-start tracking on launch |
| `momentum.notificationsEnabled` | `true` | Show session notifications |
| `momentum.statusBarAlignment` | `left` | Status bar position |

## Architecture

```
VS Code Events  →  Event Bus  →  Trackers  →  SQLite  →  Analytics  →  Dashboard
                                                                     →  Status Bar
                                                                     →  Export
```

Built with:
- **TypeScript** — VS Code Extension API
- **SQLite** — Local persistence via sql.js (WASM)
- **React + Vite** — Dashboard webview with customizable grid layout
- **Recharts** — Charts and activity rings
- **Tailwind CSS** — Styling
- **Zustand** — State management

## Dashboard Widgets

| Widget | Description |
|--------|-------------|
| Hero Dashboard | Premium live session overview with rings, metrics, and status |
| Live Session | Real-time coding session stats, timer, flow score, keystrokes |
| Activity Rings | Visual coding, focus, and flow activity rings |
| Today's Progress | Daily goal tracking with key metrics |
| AI Coach | Personalized productivity insights and suggestions |
| Focus | Deep work minutes, distractions, flow state, break tracking |
| Mission | Task management with focus mode, priorities, and XP tracking |
| Weekly Progress | Seven-day coding activity chart |
| Recent Sessions | Recently completed coding sessions |
| Workspace | Active project, branch, environment, and framework info |
| Project Health | TODO/FIXME count, build, test, lint, and CI status |
| Shipping Activity | Commits, branches, PRs, deployments, and git activity |
| Personal Records | Your best coding stats and achievements |
| Milestones | Unlockable achievements and progression |
| Tech Stack | Detected technologies in your project |
| Connected Tools | Integrated services and their connection status |

## Development

```bash
pnpm install
pnpm dev            # Watch mode for extension
pnpm build          # Build extension
pnpm build:webview  # Build dashboard webview
pnpm build:all      # Build both
pnpm test           # Run tests
pnpm test:coverage  # Run tests with coverage
pnpm lint           # Lint code
pnpm format         # Format code with Prettier
pnpm package        # Package VSIX
```

## Project Structure

```
src/
├── extension.ts           # Entry point, activates all services
├── core/                  # Logger, Config, EventBus, constants
├── tracker/               # Activity, Session, Workspace, File, Language, Idle trackers
├── database/              # SQLite schema, migrations, repositories
├── analytics/             # Analytics queries and aggregations
├── git/                   # Git integration service
├── dashboard/             # Dashboard webview provider
├── statusbar/             # Status bar display
├── commands/              # Command registration
├── export/                # Markdown/JSON/CSV export
└── types/                 # TypeScript interfaces
dashboard/webview/         # React dashboard app (Vite + Tailwind + Zustand)
```

## Roadmap

### v1.0 — Activity Tracking & Analytics
- Automatic session/project detection
- Daily & weekly analytics dashboard
- Git integration
- Export reports
- Customizable widget-based dashboard

### v1.5 — Deeper Insights
- AI Coach with smart suggestions
- Mission/task management with XP
- Personal records and milestones
- Advanced focus metrics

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
