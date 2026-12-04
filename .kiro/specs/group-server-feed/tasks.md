# Tasks: group feed runs on the server

- [x] 1. Move profile-to-agent and the mirror summary into `src/core/engine/profileAgent.ts` (shared by browser and server). _Req 2_
- [x] 2. Absolute profile mapping, with a unit test that a near-empty profile stays below 0.1. _Req 2_
- [x] 3. Server: participant sessions, `POST /feed`, server-side seed and summary, remove `/submit`, drop `mode` from the join response. _Req 1, 2_
- [x] 4. Server catalog loader (`dist/posts.json` in production, `public/posts.json` in dev). _Req 3_
- [x] 5. Client: `RemoteSwipeSession`, async swipe with a retry message, join flow without mode. _Req 1, 3_
- [x] 6. Mirror wording when the feed is unknown (group mode before the reveal). _Req 1_
- [x] 7. Trusted-proxy rate limits (`TRUST_PROXY`, last X-Forwarded-For entry) with a forged-prefix test. _Req 7_
- [x] 8. Server tests: no feed name in any participant response, balanced halves, remedies capped at 2 on the server, bad input rejected. _Req 1-6_
- [x] 9. Playwright group flow: a network listener fails the run if a phone receives a feed name before the reveal.
- [x] 10. Deploy and run both Playwright flows against production.
