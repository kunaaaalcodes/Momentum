# Contributing to DevPulse

## Development Setup

```bash
pnpm install
pnpm build:webview
pnpm dev
```

## Project Structure

- `src/extension.ts` — Extension entry point
- `src/core/` — Logger, Config, EventBus
- `src/tracker/` — Activity, Session, Workspace, File, Language trackers
- `src/database/` — SQLite schema, migrations, repositories
- `src/analytics/` — Analytics queries
- `src/git/` — Git integration
- `src/dashboard/` — Dashboard webview provider
- `dashboard/webview/` — React dashboard app
- `src/statusbar/` — Status bar display
- `src/commands/` — Command registration
- `src/export/` — Markdown/JSON/CSV export

## Pull Request Process

1. Ensure tests pass: `pnpm test`
2. Ensure lint passes: `pnpm lint`
3. Ensure build passes: `pnpm build && pnpm build:webview`
4. Update README if adding new features
5. Squash commits into meaningful changes