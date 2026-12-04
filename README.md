# Feed Mirror

> Nobody knows TikTok's real algorithm. But with what's public, what leaked and what the European Commission holds against it, we can build a transparent mirror, and show you what a feed does to you in 40 posts and in 30 days.

A neuroscience model, two sociology models and a platform algorithm, stitched into one mirror.

## What it does
1. **Swipe** 40 invented posts. The feed picks each post live from your reactions and how long you stay.
2. **Mirror**: what it learned, when it stopped being neutral, how it narrowed on one idea (tunnel) and how it tilted towards your side (polarisation).
3. **30 days**: you become the yellow dot among 700 agents. Two towns play automatically side by side; pick any two of the infinite feed, the feed with remedies and the chronological feed.
4. **Results** (6 slides): a grade A to F per feed with its reasons in plain words, then polarisation, escalation and screen time, the tunnel, your own dot, and sourced "In real life" cards with their caveats. Medians over 12 random seeds.
5. **Group mode**: the host projects a QR code. Half of the room gets the engagement feed and half the remedies feed, without knowing it. The debrief compares the two real halves.

## The chimera
| Graft | Discipline | Where in the code |
|---|---|---|
| Reward prediction error (Schultz, 1997) | Neuroscience | `society.ts`, step 4 |
| Schelling segregation (1971) | Sociology | `society.ts`, tie cutting |
| Bounded confidence (Deffuant et al., 2000) | Opinion dynamics | `society.ts`, daily friend step, boomerang |
| Adaptive recommender | Computer science | `feedAlgorithm.ts` |
| Dwell time and a fake share button | Experimental psychology | `signals.ts`, `SwipeView.vue` |
| Digital Services Act | Regulation | `realWorldCards.ts` |

## Run it
```
npm install
npm run dev            # http://localhost:5173 (app + room API)
npm test               # engine and server tests
npm run lint           # ESLint (JS, TypeScript, Vue recommended rules)
npm run typecheck      # vue-tsc
npm run check          # typecheck + lint + tests
npm run calibrate      # 3 algorithms x 10 seeds, prints ranges
npx tsx scripts/build-catalog.ts && npx tsx scripts/validate-posts.ts
npm run build && npm run build:server && PORT=3000 npm start   # production server (bundled, no TypeScript at runtime)
node tests/e2e/persona.mjs   # solo flow on 3 screen sizes, fails if any screen scrolls; screenshots in shots/
node tests/e2e/group.mjs     # 1 host + 4 phones, same fit check
# BASE_URL=https://... node tests/e2e/persona.mjs  runs the same checks against a deployed site
```
No API key is needed. `LLM_API_KEY` and `LLM_MODEL` (see `.env.example`) only enable the optional screenshot check.

## Kiro hooks (`.kiro/hooks/`)
Run after a file is saved; each one prints only a short status, or the errors to fix.
| Hook | Files | Runs |
|---|---|---|
| Catalog safety check | `src/content/batch*.ts`, `moodPending.ts` | rebuild `posts.json` + `validate-posts` |
| ESLint + type-check | `.ts` / `.vue` in `src`, `server`, `scripts`, `tests` | ESLint on the file + `vue-tsc` |
| Engine tests + calibration | `src/core/engine/*.ts` | engine tests + the 3-feed calibration |
The commands live in `scripts/hooks/` so they can also be run by hand (`echo '{"path":"src/views/HomeView.vue"}' | ./scripts/hooks/on-code-change.sh`). On success they print one line and exit 0; on failure they write the errors to stderr and exit 1, which Kiro shows as a warning. Every run is appended to `.kiro/hook-runs.log` (not versioned), which is how to check that a hook really fired.

## Repository layout
- `src/`, `server/`, `scripts/`, `tests/`: the app (below).
- `deploy/`, `scripts/deploy.sh`, `Dockerfile`: production on AWS Lightsail.
- `BRIEF-v2-changes.md`: decisions, sources checked, and the current status.

## Architecture (hexagonal)
- `src/core`: pure domain and engine, no I/O, seeded randomness. Tested without a browser.
- `src/content`: hand-written post batches, themes, real-life cards, helplines, inner-voice templates.
- `src/adapters`: room API client, screenshot downscaling and upload.
- `src/views`, `src/render`, `src/workers`: Vue UI, canvas renderer, simulation in a Web Worker.
- `server`: Hono. Rooms in memory (3 h expiry), SSE, host token, rate limits, input validation, optional vision call.

## Design
Cream paper canvas, white rounded cards, Inter only (self-hosted, no font CDN), no shadows or gradients. Clickable means pill: the main action is a green pill, secondary actions are white pills with a blue dot. Data colours: camp B blue, camp A coral, you yellow. Every app screen fits one viewport (no scrolling); results are a deck with Back / Next and arrow keys.

## Deployment (AWS Lightsail)
- Service `feed-mirror`, region `eu-north-1`, power `small` (0.5 vCPU, 1 GB), one container. HTTPS included.
- Deploy: `./scripts/deploy.sh` (builds the Docker image, pushes it, creates a deployment from `deploy/lightsail.json`, waits until it runs).
- A deploy restarts the container and **clears rooms in progress**: do not deploy during a session.
- Stop billing: `aws lightsail delete-container-service --region eu-north-1 --service-name feed-mirror`.
- No secret in the container. To enable the screenshot check, add `LLM_API_KEY` and `LLM_MODEL` to the deployment environment.

## Capacity
- Solo: the 30-day simulation runs in each visitor's browser (Web Worker), so concurrent solo users only cost static file serving.
- Group: many rooms can run at once, up to 60 participants each, one SSE connection per participant. Rooms live in memory, so the service must stay at one container.
- Rate limits per IP: 10 rooms created and 120 joins per minute (a classroom usually shares one public IP), 4 screenshot checks per 10 minutes.
- Not load-tested beyond a 4-phone room and a 60-join test.

## Content rules
All posts are original, written by hand, about invented people and places. No real person, brand, party, medium or religion. No self-harm, suicide, diet methods or weight figures, no sexual content. Mood posts of levels 3-4 stay out of the swipe until a human approves each one (`src/content/moodPending.ts`); the current 10 were approved on 4 Dec 2026. The mirror only says "the algorithm noticed you lingered on sad posts" when the user engaged with at least 2 of them, the feed served more in the second half, and mood is among the learned top 3 themes. `scripts/validate-posts.ts` enforces the safety rules on every build.

## Weights rationale
Reaction weights (share +3, like +1, skip -0.5, not for me -5, dwell bonus) are argued choices, not real platform weights. Public anchors: X's open-sourced ranker (April 2023: like 0.5, reply 13.5, negative feedback -74, report -369); Instagram calls sends per reach "one of the most important signals" (2024); the WSJ (2021) found dwell time was the main signal on bot accounts.

## Catalog
308 live posts (17 themes, about 65% at levels 3-4), written by hand in batches and reviewed in the Catalog view (`#/catalog`: filter, star, thumbs down, copy feedback). Target: about 1,500.

## Model choices to know
Where the model simplifies, on purpose:
- Posts per day are caps, not emergent behaviour: 60 for the infinite feed (people always reach it), 15 for the other two. The spec's "pause at 20" for remedies became 15 to match the 15-posts-a-day target.
- The share of side-taking posts from one's own camp is set by each feed's rule (infinite 85%, remedies 70%); only the chronological value emerges from friends. Hardliners and the camp gap are emergent.
- The engagement feed always aims one notch above the user's tolerance, even with no signal: the mirror says so instead of pretending it learned something.
- Friendship segregation (Coleman index) is in the grade but differs little between feeds.
- The low-mood exposure metric (share of level 3-4 mood posts, time until it dominates a sensitive agent's feed; "sensitive" = initial mood interest of at least 0.7) is computed and tested but not shown in the results.
- In group mode, the debrief towns are 700 simulated agents plus the participants, so the day-30 grades mostly reflect the feed, not the room. The comparison of the two real halves comes from their own 40 posts.

## Limits
Results compare mechanisms under the model's assumptions. They are not predictions, not a copy of any real algorithm and not a diagnosis. Real studies of a chronological feed (Meta, 2023) found no measurable change in attitudes after 3 months. Friendship segregation differs little between feeds in this model.

## Credits
Non-commercial demo. If KuaiRand is used for calibration: Gao et al., "KuaiRand", CIKM 2022, doi:10.1145/3511808.3557624 (CC BY 4.0).
