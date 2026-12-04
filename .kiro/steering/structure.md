---
inclusion: always
---
# Structure

- `src/core/domain` types; `src/core/engine` signals, feed algorithm, swipe session, mirror, society (agents, 30 days), metrics, profile-to-agent.
- `src/content` hand-written post batches (`batch*.ts`, append only: ids must never change), themes, real-life cards, helplines, inner-voice templates.
- `src/adapters` browser adapters: room API, remote (server-run) swipe session, screenshots.
- `src/views`, `src/components`, `src/render`, `src/workers`, `src/store` Vue UI, canvas renderer, simulation worker, app state.
- `server` Hono app, in-memory rooms, server catalog, optional vision call.
- `scripts` catalog build and validation, calibration, deploy, Kiro hook commands (`scripts/hooks`).
- `tests` unit and server tests; `tests/e2e` Playwright flows.
- `.kiro` hooks, steering, specs, MCP settings (never git-ignored).
