# Design: group feed runs on the server

## Approach
`src/core` has no I/O, so the server reuses `SwipeSession` as is. Each participant in `server/rooms.ts` holds a
`SwipeSession` created on their first feed call, seeded from `crypto.randomBytes`, with the room's mood setting.

## API
- `POST /api/rooms/:code/join` returns `{ participantId, hideMood }` (no mode).
- `POST /api/rooms/:code/feed` `{ participantId, reaction?, dwellMs? }`: without a reaction it returns the current post;
  with one it advances. While running: `{ post, step, done: false }`. After 40: `{ step, done: true, history, profile }`.
  The server then stores `profileToAgent(profile)` and `mirrorSummary(history)` (both in `src/core/engine/profileAgent.ts`).
- The old `POST /submit` is removed.
- `GET /api/rooms/:code/me/:id` reveals the feed only in the results state (unchanged).

## Client
`src/adapters/remoteSession.ts` exposes the same surface as `SwipeSession` (`current`, `step`, `done`, `history`,
`profile`, `react`), with an async `react`. `SwipeView` awaits it and keeps the post on a network error.
`MirrorView` derives `feedKind` = solo mode, or the revealed mode, or `unknown`; with `unknown` it uses wording that
does not hint at the feed.

## Profile mapping
`profileToAgent` uses an absolute scale (`0.05 + 0.95 * (1 - exp(-interest / 0.8))`) instead of dividing by the max,
so a near-empty profile is not stretched to full interest on a noise theme.

## Proxy
`TRUST_PROXY=1` in `deploy/lightsail.json`. `ipOf` takes the last X-Forwarded-For entry, else the socket address.
