# Contributing to Momentum

## Development Setup

```bash
pnpm install
pnpm build:webview   # Build the React dashboard first
pnpm dev             # Watch mode for extension
```

## Project Structure

```
src/
├── extension.ts           # Entry point — activates all services
├── core/                  # Config, EventBus, Logger, constants
│   ├── Config.ts          # VS Code settings manager
│   ├── Events.ts          # Typed event bus for inter-module communication
│   ├── Logger.ts          # Output channel logger
│   └── constants.ts       # Extension config keys, commands, event channels
├── tracker/               # Tracking services
│   ├── ActivityTracker.ts # Document changes, keystrokes, idle detection
│   ├── SessionTracker.ts  # Session lifecycle (start/stop/pause/resume)
│   ├── WorkspaceTracker.ts# Workspace folder and project detection
│   ├── FileTracker.ts     # Per-file time tracking
│   ├── LanguageTracker.ts # Language detection (30+ languages)
│   └── IdleTracker.ts     # Idle state management
├── database/              # SQLite persistence
│   ├── Database.ts        # Initialization, migrations, schema loading
│   ├── schema.sql         # Full SQL schema
│   ├── sqljs-types.ts     # sql.js type wrappers
│   ├── helpers.ts         # Query helpers
│   └── repositories/      # Data access layer
│       ├── SessionRepository.ts
│       ├── ActivityEventRepository.ts
│       ├── FileRepository.ts
│       ├── ProjectRepository.ts
│       └── FocusRepository.ts
├── analytics/             # Analytics engine
│   ├── AnalyticsService.ts # Aggregations: today, weekly, per-project, per-language
│   └── __tests__/
├── dashboard/             # VS Code webview provider
│   └── DashboardProvider.ts # Bridges extension data to the React app
├── git/                   # Git integration
│   └── GitService.ts      # Repository, branch, commit stats
├── statusbar/             # Status bar UI
│   └── StatusBarManager.ts
├── commands/              # Command registration
│   └── index.ts           # All 6 commands
├── export/                # Report export
│   └── Exporter.ts        # Markdown, JSON, CSV
└── types/                 # Shared TypeScript interfaces
    └── index.ts           # All data types and DashboardPayload shape

dashboard/webview/         # React dashboard application
├── src/
│   ├── main.tsx           # React entry point
│   ├── App.tsx            # Router: Overview / Settings
│   ├── components/        # 18 widget components
│   ├── dashboard/         # Grid system, layout profiles, widget registry
│   ├── pages/             # Overview and Settings pages
│   ├── store/             # Zustand state management
│   ├── hooks/             # VS Code message bridge hook
│   └── types.ts           # Widget grid types
```

## Database Schema

The extension uses **sql.js** (SQLite compiled to WASM) for local persistence. The schema is at `src/database/schema.sql`. Key tables:

- `projects` — Tracked project metadata
- `sessions` — Coding sessions (start, end, active time, focus flag)
- `activity_events` — Granular activity log (active, idle, resume, file_save)
- `file_activities` — Per-file time tracking and language
- `focus_sessions` — Deep work session tracking

## Pull Request Process

1. Ensure tests pass: `pnpm test`
2. Ensure lint passes: `pnpm lint`
3. Ensure build passes: `pnpm build && pnpm build:webview`
4. Add tests for new functionality
5. Update README if adding new features
6. Squash commits into meaningful changes

## Coding Conventions

- **TypeScript** — Strict mode, no `any` where avoidable
- **Imports** — Path aliases not used; relative imports only
- **Event-driven** — Inter-module communication via `eventBus`, not direct coupling
- **Error handling** — Wrap async operations, log via `logger`, surface user errors via `vscode.window`
- **Testing** — Vitest for unit tests; coverage threshold 80%

## Build Commands

```bash
pnpm dev            # Watch mode (extension)
pnpm build          # Production build (extension)
pnpm build:webview  # Production build (dashboard)
pnpm build:all      # Build both
pnpm test           # Run unit tests
pnpm test:coverage  # Run tests with coverage report
pnpm lint           # ESLint
pnpm lint:fix       # ESLint auto-fix
pnpm format         # Prettier
pnpm package        # Package into .vsix
pnpm publish        # Publish to VS Code Marketplace
pnpm publish:ovsx   # Publish to Open VSX Registry
```
