# Feed Mirror

> Nobody knows TikTok's real algorithm. But with what's public, what leaked and what the European Commission holds against it, we can build a transparent mirror, and show you what a feed does to you in 40 posts and in 30 days.

A neuroscience model, two sociology models and a platform algorithm, stitched into one mirror.

## What it does
1. **Swipe** 40 invented posts. The feed picks each post live from your reactions and how long you stay.
2. **Mirror**: what it learned, when it stopped being neutral, how it narrowed on one idea (tunnel) and how it tilted towards your side (polarisation).
3. **30 days**: you become a white dot among 700 agents. Compare an infinite feed, a feed with remedies and a chronological feed.
4. **Report**: grade A to F, key numbers with ranges over 12 seeds, sourced "In real life" cards.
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
npm run calibrate      # 3 algorithms x 10 seeds, prints ranges
npx tsx scripts/build-catalog.ts && npx tsx scripts/validate-posts.ts
npm run build && PORT=3000 npm start   # production server
node tests/e2e/persona.mjs && node tests/e2e/group.mjs   # with a server running; screenshots in shots/
```
No API key is needed. `LLM_API_KEY` and `LLM_MODEL` (see `.env.example`) only enable the optional screenshot check.

## Architecture (hexagonal)
- `src/core`: pure domain and engine, no I/O, seeded randomness. Tested without a browser.
- `src/adapters`: room API client, screenshot downscaling and upload.
- `src/views`, `src/render`, `src/workers`: Vue UI, canvas renderer, simulation in a Web Worker.
- `server`: Hono. Rooms in memory (3 h expiry), SSE, host token, rate limits, input validation, optional vision call.

## Content rules
All posts are original, written by hand, about invented people and places. No real person, brand, party, medium or religion. No self-harm, suicide, diet methods or weight figures, no sexual content. Mood posts of levels 3-4 stay out of the swipe until a human approves each one (`src/content/moodPending.ts`).

## Weights rationale
Reaction weights (share +3, like +1, skip -0.5, not for me -5, dwell bonus) are argued choices, not real platform weights. Public anchors: X's open-sourced ranker (April 2023: like 0.5, reply 13.5, negative feedback -74, report -369); Instagram calls sends per reach "one of the most important signals" (2024); the WSJ (2021) found dwell time was the main signal on bot accounts.

## Limits
Results compare mechanisms under the model's assumptions. They are not predictions, not a copy of any real algorithm and not a diagnosis. Real studies of a chronological feed (Meta, 2023) found no measurable change in attitudes after 3 months. Friendship segregation differs little between feeds in this model.

## Credits
Non-commercial demo. If KuaiRand is used for calibration: Gao et al., "KuaiRand", CIKM 2022, doi:10.1145/3511808.3557624 (CC BY 4.0).
