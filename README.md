# Momentum

**Developer Productivity Companion for VS Code**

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

Install from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=momentum.momentum) or [Open VSX Registry](https://open-vsx.org/extension/momentum/momentum).

### From VSIX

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
- **SQLite** — Local persistence via sql.js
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
