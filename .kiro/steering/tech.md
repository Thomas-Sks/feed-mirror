---
inclusion: always
---
# Tech

- Vite + Vue 3 + TypeScript (strict). Hono server (rooms, SSE, server-side group feed). Vitest + Playwright.
- Hexagonal: `src/core` is pure (no I/O, no `Date.now()`, no `Math.random()`: use the seeded `createRng`). Browser and server adapters live outside it, and the server reuses `src/core` as is.
- The 30-day simulation runs in a Web Worker with typed arrays. Send only plain objects to the worker (no Vue proxies).
- Design system in `src/style.css`: cream canvas, white rounded cards, Inter only (self-hosted), no shadows or gradients. Main action = green pill; secondary = white pill with a blue dot. Camp B blue, camp A coral, "you" yellow.
- Every app screen fits one viewport: `tests/e2e/persona.mjs` and `tests/e2e/group.mjs` fail if anything scrolls.

## Before saying a change is done
- `npm run check` (vue-tsc + ESLint + unit/server tests).
- After any change in `src/core/engine`: `npm run calibrate` and keep the targets (infinite about 55% extremes, tolerance about 3.9, 60 posts/day; remedies and chronological about 5%, about 2, 15).
- After any change in `src/content`: `npx tsx scripts/build-catalog.ts && npx tsx scripts/validate-posts.ts`.
- After a UI change: run the Playwright flows and look at the screenshots in `shots/`.
- Deploy with `./scripts/deploy.sh` (AWS Lightsail, one container: rooms live in memory, a deploy clears them).
