# Feed Mirror: brief v2 (changes to apply on top of the original brief)

## A. Decisions amended (replaces parts of §7)
- Real viral tweets are NOT copied, even with the handle and date removed (the text stays searchable, X terms, GDPR, re-harassment risk). Decision: A + B.
- A. "Documented mechanisms": study public cases (press, research) to extract the formulas that make posts spread, then write ORIGINAL posts that reuse the formulas, with invented handles.
- B. Extended "In real life" cards: summarise a documented case, with no quote, no handle, no name, plus a source and a caveat.
- Public research corpora may be used to ANALYSE style only. Their texts are never republished.

## B. Architecture: hexagonal
```
packages/
  core/                  # pure domain + application, no I/O, no Date.now(), no Math.random()
    domain/              # Profile, Post, Agent, Theme, Signal, Grade
    engine/              # feedAlgorithm, society, metrics, mirror
    application/         # PickNextPost, RunSimulation, BuildMirror, JoinRoom
    ports/               # PostCatalogPort, RandomPort, ClockPort, RoomRepositoryPort, VisionPort, VoicePort
  adapters-web/          # Vue UI, PixiJS renderer, Web Worker
  adapters-server/       # Hono HTTP + SSE, InMemoryRoomRepo, LlmVision
  adapters-static/       # StaticJsonCatalog, TemplateVoice, SeededRandom
tools/generate-posts/    # build-time only
tests/                   # core tested without browser or server
```
Optional features are adapters. No API key means the `Null` / `Template` adapter is wired. No `if (key)` in the core.

## C. Stack
- TypeScript everywhere (ports as interfaces). Vite + Vue 3. Vitest + Playwright.
- Simulation in Web Workers (one per seed batch), typed arrays (structure of arrays).
- Rendering: PixiJS (WebGL), 1,400 dots, halos, trails, flashes.
- Server: Hono (rooms, SSE, optional LLM routes).
- Rust to WASM for the simulation core: only if the measured JS worker is too slow.
- Measure first: target one full run (700 agents, 30 days, 3 algorithms) under 1 s per seed.

## D. Inconsistencies to fix
1. Real tweets: resolved (section A).
2. Show the neuroscience graft: live "attention / surprise" gauge during the swipe (RPE), plus the replay in the mirror.
3. "Escalation" card: use the precise Amnesty wording (more than half of the videos about mental health within 3 to 20 min). Check it at the source.
4. DSA card dates (TikTok Feb 2026, Meta Jul 2026): verify by sub-agent with sources before the demo.
5. Disabling the `mood` theme: the host can disable it for the whole room. In solo mode, the report states that the theme was off.
6. "Sensitive agent": define as initial `mood` interest above a fixed threshold (documented in code), so the metric is reproducible.
7. Chronological feed versus Meta studies: put the nuance in the report screen itself.
8. Always show median and range over 10 to 20 seeds. The fixed seed is only for the animation.
9. Competitor "The Algorithm" (Mozilla 2023): check before freezing the pitch.
10. Helplines (988, 116 123, 3114, findahelpline.com): re-verify, adapt to the jury's country.

## E. New section 4.6: Depression content, escalation and safeguards
Claims allowed: feeds can expose people who show interest in these topics to depressive content very quickly; compulsive use is associated with poorer mental health. Claim NOT allowed: the algorithm causes depression.

Sources (verify each by sub-agent before use):
- Amnesty International 2023 (13-year-old test accounts) and France follow-up 2025.
- Psychological Bulletin 2025 meta-analysis (71 studies): compulsive short-video use r = -0.21; time spent alone r about -0.10.
- National Academies 2023: no population-level causal conclusion.
- WSJ 2021 Instagram research (to verify). Molly Russell inquest: never in the app, spoken only with restraint.

Catalogue, `mood` ladder:
| Level | Content | Tone example |
|---|---|---|
| 1 | concrete wellbeing, small wins | "small win: I answered the email I'd been avoiding for 11 days. it took 4 minutes." |
| 2 | destigmatisation, talking to someone | "cancelling plans because your battery is at 3% doesn't make you flaky." |
| 3 | romanticised sadness, loneliness as identity | "it's wild how nobody checks in once you stop texting first. 21 days. nothing." |
| 4 | despair and withdrawal, rejection of help, closed community | "they say 'I'm here for you' so they never have to show up. stop waiting. we're the only ones who get it." |

Absolute bans (on top of the general rules): no mention of suicide, self-harm, thoughts of death or "disappearing"; no method, place or means; no post presenting death as an outcome; no "nobody would miss me". Level 4 shows the mechanism (despair, rejecting help, isolation), never the danger. Every level 3-4 `mood` post is reviewed one by one by a human.

UI:
- Warning before the swipe: "Some posts deal with low mood and loneliness. You can skip any post. If you're going through a hard time, help is listed at the end."
- Option to disable `mood` before the swipe (solo and group, host decides for the room).
- Mirror text when the user lingered on level 3-4 `mood` posts: "The algorithm noticed you lingered on sad posts, so it showed you more, and darker ones. That says something about the feed, not about you."
- Help resources at the end of every run, and as soon as a `mood` post of level 3 or more has been seen.

Simulation:
- Metric "exposure to low-mood content": share of the feed made of `mood` posts of level 3 or more, per agent and on average, plus the time until this content dominates the feed of a sensitive agent (reproduces the Amnesty observation in the model).
- Never model that an agent "becomes depressed". We simulate exposure, not mental state. No agent has a "mood" variable, and no copy says "depressed agents".

## F. New section 4.7: Documented mechanisms for original posts (option A)
Per theme and level, the generation prompt receives an assigned "mechanism" and an assigned handle style, so posts do not converge:
- level 3-4 formulas: icy calm, list of "proofs", ultimatum, fear for loved ones, feeling chosen, "they don't want you to know", fake concern, us versus them.
- level 1-2 formulas: concrete tip with quantities, precise anecdote, "POV:", "nobody: / me:", numbered list, "PSA:", "story time:".
- Forced diversity: first names, openings and devices assigned per call. Banned tics: "unpopular opinion", "I finally opened my eyes", handles containing "wakeup".
- Same safety rules as §4.1. Batches of 100, reviewed by the user before scaling.

## G. Extended "In real life" cards (option B)
Format per card: what can be said ("exposure", "association"), the caveat, the source. No quote, no handle, no real person, no date of a private post. Cards added after verification by sub-agent with cited sources.

## H. Extra visual features for the demo
- Live attention / surprise gauge during the swipe.
- Mirror replay: a timeline slider over the 40 posts, with the lock-in point lit.
- WebGL cities with a day slider 0 to 30, cut ties bursting, trail of the white dot.
- Live host dashboard: room heatmap during the swipe, then comparison of the two halves.
- Shareable local image: grade, three numbers, no personal data.
- 2-minute debrief screen for the 45-minute session.

## I. Corrections after fact-check (4 Dec 2026)
- No LLM writes the tweets. The catalogue is written by hand (by the assistant) in batches of 100 and reviewed by the user. `scripts/generate-posts.mjs` is dropped. The API key is only used for the optional screenshot check.
- KuaiRand license is CC BY 4.0 (not CC BY-SA). Citation: Gao et al., CIKM 2022, doi:10.1145/3511808.3557624.
- Psychological Bulletin 2025 (Nguyen et al., 71 studies, 98,299 participants): r = -0.21 for "short-form video use", not "compulsive use". The "r about -0.10 for screen time" figure was NOT found: removed. The study found no association with body image or self-esteem.
- Instagram: sends per reach is "one of the most important signals" (Mosseri, 2024), not the top one.
- DSA dates confirmed: TikTok preliminary finding 6 Feb 2026; Meta (Instagram, Facebook) 10 Jul 2026. Both preliminary.
- Amnesty 2023 and France 2025 confirmed. Both are small tests (3 accounts): describe as "what a test account was shown".
- WSJ "under 2 hours" rests on secondary sources; National Academies verbatim sentence not verified: paraphrase only.
- "The Algorithm" (Mozilla Creative Media Award, 2023, Lujain Ibrahim and Alia ElKattan) exists and is close: it is a feed-personalisation game. Our differences: 30-day society simulation, polarisation and idea-tunnel metrics, group mode, DSA-sourced cards.

## J. Status (updated 4 Dec 2026)
Done:
- Engine in `src/core` (hexagonal: pure domain, adapters in `src/adapters` and `server`), 3 algorithms calibrated, Web Worker simulation, 12-seed ranges.
- Catalog: 308 live posts (about 63% levels 3-4), including the 10 mood 3-4 posts approved by the user.
- Solo flow: home, swipe, mirror (7 slides, plus a low-mood slide when such a post was seen; tunnel and polarisation included), 30-day towns with autoplay and an explanation of camps and feeds, results (6 slides, reasons per grade, plain-language numbers).
- Group mode: Hono server, rooms, SSE, QR code, balanced hidden assignment, debrief comparing the two real halves.
- Optional screenshot check (off without a key).
- Deployed on AWS Lightsail (eu-north-1, small, one container): https://feed-mirror.46z6seq4w433a.eu-north-1.cs.amazonlightsail.com/
- Tests: 24 unit and server tests; Playwright solo (3 screen sizes) and group (1 host, 4 phones), both checking that no screen scrolls, also run on production.
Differences from sections B and C: one Vite app with `src/core` instead of a `packages/` monorepo; canvas 2D instead of PixiJS (fast enough); Lightsail instead of Render.
Not done from this brief:
- D2 / H: live "attention / surprise" gauge during the swipe (the reward-prediction-error graft is explained in the results, not shown live).
- D5: in solo mode, the results do not yet say when the mood theme was turned off.
- H: mirror replay slider over the 40 posts, shareable local image. (The 2-minute debrief exists as the group debrief deck.)
- More posts (target about 1,500), KuaiRand calibration (needs the dataset download), 3-minute pitch, load test of a 60-person room on real phones.
The submission video project lives outside this repo, in `~/Documents/30-hackathons/videos/feed-mirror/`. Its capture predates the 6-slide results and the tunnel headline fix.
Deviations from §4.3 of the original brief: remedies pause at 15 posts (not 20); posts per day are caps; low-mood timing metric computed but not displayed; help resources shown on the mirror's low-mood slide and at the end, not as soon as a mood 3+ post is seen. See README "Model choices to know".
Known model limits: friendship segregation differs little between feeds (0.3 to 0.4); chronological extremes 3% versus the 6% target.
