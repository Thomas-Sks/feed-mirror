# Spec: Feed Mirror product video

Sources: `plan/brief.md` (approved), `README.md`, `BRIEF-v2-changes.md`, `src/views/*.vue`,
`src/content/realWorldCards.ts`, `shots/*.png`, `src/theme.ts`, `src/layout.ts`,
`src/components/Stitches.tsx`, `src/kit/transitions.ts`.

## GOAL

In 120 s, make the viewer feel what a recommendation feed does to a person, then show that Feed
Mirror makes it visible and measurable with a chimera of six disciplines stitched into one model,
recorded live in the real product.

## OUTPUT

- 16:9 only, 1920×1080, 30 fps, **120 s = 3600 frames** (± 30 frames).
- Captions burned in from the script (`captions: 'script'`), 42 px on `theme.captionBg`, max 42
  characters per line, centered at x = 1150 (right of the facecam).
- Facecam reserved bottom-left (`facecam.reserve: true`): circle 346 px at x 96, y 680
  (`layout.facecam`), shrinks to 0.62 during zooms. Nothing important ever sits in
  x 96–442, y 680–1026.
- Product share: product footage on screen in beats 3–9, **90 s of 120 s (75 %)** (beats 3–8
  = 79 s, plus the 11 s caveat slide in beat 9). Requirement ≥ 50 %: met.

### Beats (act split; durations are scene lengths, transition overlaps included)

| # | id | act | s | frames | concept | product footage |
|---|---|---|---|---|---|---|
| 1 | hook | hook | 9 | 270 | kinetic-type over an endless card column | no |
| 2 | chimera | reveal | 13 | 390 | illustration (six stitched grafts) | no |
| 3 | reveal | reveal | 5 | 150 | product-full (home screen) + lightning | yes |
| 4 | swipe | feature | 15 | 450 | product-split (panel right) | yes |
| 5 | mirror | feature | 15 | 450 | product-full (zooms) | yes |
| 6 | sim | feature | 15 | 450 | product-split (panel left) | yes |
| 7 | report | proof | 14 | 420 | product-full + counter overlay | yes |
| 8 | group | feature | 15 | 450 | product-split: host screen + phone | yes |
| 9 | limits | proof | 11 | 330 | spotlight on the caveat slide | yes |
| 10 | close | cta | 8 | 240 | cta | no |
| | | | **120** | **3600** | | |

Act shares: hook 7.5 %, reveal 15 %, feature (showcase) 50 %, proof/climax 21 %, close 6.7 %.
The reveal act is long on purpose: the chimera is the Frankenstein track's core idea.
The climax is beat 7 (grades F vs A, then the hardliner counter).

## LOOK

The product's own design system (`src/style.css`, "warm storybook on cream paper"), mapped in
`src/theme.ts`. Flat paper, not glossy.

- **Canvas**: `theme.canvas` `#f5f1e4` with paper grain at 4 % opacity (seeded noise, static per
  frame seed so it shimmers at 1 frame in 3) and the `theme.aurora` paper tones drifting at most
  40 px over 10 s (`gentle` curve). No glow, no blurred blob, no gradient fill on any shape or text.
- **Cards / panels**: `theme.panel` white, radius `theme.radius.card` 50 for the product frame and
  big panels, `radius.mid` 28 for explainer cards and graft patches, `radius.small` 10 for chips.
  No drop shadow: cards separate from paper by color only, plus an optional 1 px `theme.line`
  hairline. The only shadow in the video is the facecam's (added in the presenter pass).
- **Text**: `theme.text` ink `#2c2e2a` for headlines, `theme.body` graphite for body,
  `theme.muted` stone for labels. Inter only (`theme.fontDisplay`), weight 500 for headings, 400 for
  body, never above 500. Tracking from `theme.tracking(px)` (-0.06 em ≥ 64 px, -0.04 em ≥ 32 px,
  -0.02 em below). Sizes from `layout.type`: hero 132, headline 64, title 48, body 30, stat 220;
  labels **28 px minimum** (override `label: 26` → 28 so no text is below 28 px). Sentence case,
  no ALL CAPS, no eyebrow labels in the video's own overlays.
- **Accent rule (one accent)**: `theme.accent` coral `#ff705d` is the only emphasis color in our
  overlays, on large text and key numbers only (≥ 48 px), at most one emphasized phrase per frame.
- **Product roles (not accents; use them only where the product uses them)**: `theme.grass`
  `#8ed462` = main action (CTA pill in the close, progress bars, the "click" ripple ring);
  `theme.coral` / `theme.sky` = camp A / camp B inside data visuals only (`series`);
  `theme.sunshine` `#f5e211` = "you" (the yellow dot) and the single lightning bolt.
- **Signature motif: Frankenstein seams** (`src/components/Stitches.tsx`). Ink `theme.text`
  thread, stroke 3 px, cross-stitch half-length 13 px, spacing 34 px, thread draws over 20 frames
  with `expo-out`, cross-stitches pop with the `precise` spring as the thread head passes.
  Uses, and no others:
  1. Chimera: 6 seams join the six graft patches (one seam per graft as it lands).
  2. Reveal: the assembled patchwork's seams stay visible around the product frame for 20 frames,
     then fade with the backdrop.
  3. Every product-split scene: one short seam (6–8 stitches) ties the explainer panel to the
     product frame edge as the panel lands ("the explanation is grafted onto the product").
  4. Report: one seam joins the model grade card to the "In real life" source card (model ↔ world).
  5. Close: one seam draws under the wordmark and closes the video.
  At most one seam drawing at a time outside the chimera.
- **Lightning (once)**: at the chimera → reveal cut only. A flat zig-zag bolt, `theme.sunshine`
  fill with a 3 px ink outline, 260 px tall, centered on the patchwork; draws on in 4 frames,
  holds 4 frames, exits in 8 frames (scale 1 → 0.9, opacity → 0). It rides on the `light-leak`
  transition (sunshine / white / grass, intensity 0.5, as in `transitions.ts`). No flicker loop,
  no second flash anywhere.
- **Product frame**: browser frame, radius 50, white chrome bar 38 px with three `theme.line`
  dots; full shots use `layout.product({ headline, facecam: true })`; splits use
  `layout.split({ ratio: 0.62, facecam: true })`. Phone frame (group scene): portrait, radius 50,
  ink bezel 14 px.
- **Headlines** (our overlays): top, y = 84, 64 px, ink, max 2 lines, max 8 words.

## MOTION

All values at 30 fps. Pure functions of the frame; seeded randomness only.

- **Curves**: expo-out `(0.16, 1, 0.3, 1)` entrances, zoom in, counters; smooth
  `(0.25, 0.1, 0.25, 1)` UI state; dramatic `(0.7, 0, 0.3, 1)` big camera moves (chimera →
  reveal); gentle `(0.4, 0, 0.6, 1)` drift and tilt; zoom out `(0.65, 0, 0.35, 1)`.
- **Springs**: precise `{ damping: 200, stiffness: 300 }` chips, bullets, stitches; heavy
  `{ damping: 200, stiffness: 80, mass: 2 }` product frame, panels, graft patches;
  hero overshoot `{ damping: 12, stiffness: 200, mass: 0.5 }` one per scene max (used on: the
  sixth graft in chimera, the "F" grade in report, the wordmark in close).
- **Entrances**: opacity 0→1 over 6 frames + translateY 24 px→0 (or scale 0.96→1) over 18 frames
  + blur 8 px→0 over 12 frames (`useEnter`). Exits mirror it over 12 frames (`useExit`), never a
  plain fade. Text rises from a clip mask (masked reveal), 16 frames.
- **Stagger**: `Math.pow(i, 0.8) * 4` frames (base 4).
- **Secondary moves**: 60 % of the hero distance, start 4 frames after the hero.
- **Ambient tilt**: product frame drifts 2.5° on X and 3° on Y over the whole shot (gentle,
  sin period 8 s). Stops (eases to 0 over 9 frames) during zooms and while a caption-critical
  number is read.
- **Parallax**: 3 layers (paper backdrop / product or patchwork / headline + panel); front moves
  2× the mid layer, back 0.4×.
- **Zoom-on-click**: 1.8× default; 1.6× on mirror and report slides (text-dense, already large);
  2.0× on the swipe counter "1 of 40" and the like button. In 27 frames (0.9 s) ending on the click,
  hold 54 frames (1.8 s) or the click's `hold`, out 27 frames. Clicks < 45 frames apart pan inside
  the zoom. A zoom never spans a scene cut. Facecam shrinks to 0.62 during zooms.
- **Spotlight** (limits scene): rest of the frame dims to 35 % brightness over 12 frames; target
  scales 1.08.
- **Counters**: expo-out over 36 frames, tabular figures, final value holds ≥ 30 frames.
  Counters only re-state a number visible in the same frame's capture (see BANNED).
- **Bars / line draw-on** (explainer panels): bars grow from baseline, stagger 3 frames, one
  highlighted bar in `theme.accent`; lines draw with `@remotion/paths` over 30 frames.
- **"Light sweep" replaced** (flat look): after a key element lands, an ink underline 3 px draws
  under it in 18 frames (expo-out) instead of a light band.
- **Cadence**: something new every 60–120 frames (2–4 s). Camera still while a headline or a
  product sentence is being read.
- **Capture rate**: dull stretches at `rate` 1.5–2 (never above 2); loading spinners cut.

### Per-scene hero move and explainer

1. **hook**: an endless column of white post cards (invented texts from `src/content/`, level 1–2
   only, product card style) scrolls upward at 140 px/s behind the line; at 4 s it slows
   (expo-out over 30 frames) and a coral question mark lands on an empty "algorithm" box. Three
   chips stagger in under it: "open-sourced ranker, 2023", "WSJ investigation, 2021",
   "EU Digital Services Act, 2026". Hero: the scroll stopping.
2. **chimera**: six patches (white, radius 28, different sizes, irregular patchwork, never a grid)
   land one by one every 54 frames (from frame 30), each showing discipline + graft + year, joined
   by a seam as it lands. Order and labels (README "The chimera"):
   neuroscience: reward prediction error (Schultz, 1997) · sociology: Schelling segregation (1971)
   · opinion dynamics: bounded confidence (Deffuant et al., 2000) · computer science: adaptive
   recommender · experimental psychology: dwell time and a fake share button · regulation: Digital
   Services Act. At frame 330 the patchwork contracts (heavy spring) into one rounded mirror shape.
   Hero: the sixth patch landing with hero overshoot, completing the creature.
3. **reveal**: lightning, then the home screen (`shots/desktop-1-home.png` equivalent, live
   footage) appears inside the mirror shape and expands to the full product frame (dramatic,
   24 frames). Wordmark "Feed Mirror" 132 px rises from a mask above it, then slides to the top-left
   chrome. Hero: the patchwork becoming the product frame.
4. **swipe** (split, product left 62 %): zooms on "1 of 40" and a Like click. Explainer panel
   "How the feed reads you", 3 points, staggered: "What you like and skip", "How long you stay
   (capped at 20 s)", "Share is a fake button". Panel visual: a mini "expected vs. got" meter
   labeled "In the model: surprise raises interest" that ticks up on each like in the footage
   (synced to click events). It is a drawn explainer, clearly outside the product frame, titled
   "In the model", never styled as product UI (see BANNED).
5. **mirror** (full, zooms): lock-in curve with its "post N: no longer neutral" marker
   (zoom 1.6×), tunnel big numbers, taking-sides bar. Small coral callouts (≤ 5 words) point at
   the marker and the big number. Explainer: a thin ribbon of 8 segments under the frame mirroring
   the deck progress, the visited segment lighting grass. Hero: the zoom onto the lock-in marker.
6. **sim** (split, product right 62 %, panel left): the two towns playing to day 30.
   Explainer panel "One town, three feeds": three rows with a colored chip each (infinite: up to
   60 posts a day · remedies: intensity capped, themes mixed, the other side shown, breaks ·
   chronological: latest first). Spotlight follows the yellow "you" dot (callout "you", sunshine
   ring). Hero: the infinite-feed dots climbing to the top band.
7. **report** (full + overlay): grades slide (zoom 1.6× on the three grade cards; the F lands with
   hero overshoot ding), then the hardliners slide; a counter overlay re-states the infinite-feed
   median and range from the capture, then a seam joins the grade card to the "Addictive design"
   source card (European Commission). Hero: the F grade punch.
8. **group** (split: host browser frame 62 % + portrait phone frame 24 % overlapping its right
   edge by 40 px; panel only as 3 short chips under the phone): QR lobby with the count ticking up,
   the phone joining, the reveal banner, the intensity bars, the phone's "You had the … feed".
   Hero: the phone sliding in beside the host screen as the count ticks.
9. **limits**: the caveat slide ("A model compares mechanisms. It does not predict people.")
   with spotlight on the headline then on the Meta 2023 lede; two ink-underlined phrases.
   Hero: the spotlight landing.
10. **close**: paper backdrop, the mirror patchwork shape returns small, wordmark "Feed Mirror"
    132 px, the one line, a grass pill "Try it: <URL>" (placeholder `feed-mirror.example`, to be
    replaced by the user), seam closes underneath. Hero: the wordmark landing.

## TRANSITIONS

Names from `src/kit/transitions.ts`. Each cut different from the previous; 8 distinct names used.

| Cut | Into | Name | Frames | Why |
|---|---|---|---|---|
| 1→2 | chimera | `mask-wipe` | 14 | tone change, from the black box to the build |
| 2→3 | reveal | `light-leak` | 22 | the single lightning reveal (only `light-leak` of the video) |
| 3→4 | swipe | `zoom-through` | 14 | dive through the "Start on your own" button |
| 4→5 | mirror | `push` | 16 | next step of the same flow |
| 5→6 | sim | `iris` | 18 | opens from the yellow "you" point |
| 6→7 | report | `push-cut` | 12 | punch on the beat into the grades (climax) |
| 7→8 | group | `whip-pan` | 12 | sibling mode, energy change |
| 8→9 | limits | `flip` | 18 | flip side: what the model does not say |
| 9→10 | close | `fade` | 12 | two calm scenes |

Big ones: `light-leak` at the reveal (frame ~660), `push-cut` into the climax. Never transition
while a product sentence is being read on either side: every scene holds its last 15 frames still.

## SOUND

- Voice-over: the presenter reads `script.md` after the cut; leave 10–15 % silence (the script
  uses 219 of 276 words of budget).
- SFX only from `@remotion/sfx`: `whoosh` 3 frames before each transition (except `fade`, none);
  `whip` on the `whip-pan`; `click` on every logged product click; `switch` on each graft seam
  completing in the chimera (6, at -4 dB relative to clicks); `ding` twice in the whole video:
  the F grade landing and the close wordmark. The lightning gets the `whoosh` of the `light-leak`
  only, no thunder or meme sound.
- Music optional: soft, 120 BPM (one bar = 60 frames), ducked −12 dB under voice. Scene cuts fall
  on whole seconds, so they align with half-bars.
- Mix: voice > sfx (global 0.35) > music.

## BANNED (additions to the global list in `references/motion.md`)

- Any claim or caption that a feed or algorithm **causes** depression, mental illness or
  polarisation in real people. Allowed: "exposure", "association", "in the model".
- Any number on screen that is neither visible in the same frame of the capture nor stated in the
  README. Live-run numbers (grades, %, post numbers, "3.2 vs 1.4") only re-stated from the frame
  they appear in; never typed as fixed values in a scene or caption.
- A fake "attention / surprise gauge" drawn **inside** the product frame or styled like product UI:
  the app has no such gauge (see QA). The surprise idea lives only in an explainer panel titled
  "In the model".
- The "In real life · Escalation" card (it mentions suicide) and any helpline block in zoom or as a
  dramatic beat; low-mood posts held on screen or zoomed. The helpline block may pass in the phone
  reveal at normal size, unemphasised.
- Real people, brands, parties, logos or app UIs (no TikTok logo or interface; the name is spoken
  and appears once as text in the hook). Camps stay "camp A" / "camp B".
- Halloween horror clichés: blood, skulls, neon green, glitch, dark mode, creepy fonts,
  heartbeat or scream sounds. Frankenstein stays in seams and one flash.
- Glows, glossy highlights, drop shadows on cards, gradients on shapes or text, glassmorphism.
- The host lobby showing a LAN IP or a deployment URL other than the placeholder (see FOOTAGE).
- Words in overlays: "dopamine", "addicted users", "brainwashed", "radicalised you",
  "revolutionary", "AI-powered" (the inner voice is fixed templates, not AI).

## QA (critic checks first)

1. Every number visible in an overlay matches the capture frame it sits beside, or the README.
2. No causal mental-health claim anywhere (captions, headlines, panels).
3. The swipe explainer's surprise meter is outside the product frame and titled "In the model".
4. Lightning appears exactly once; `light-leak` exactly once; no glow or shadow on cards.
5. Facecam zone (x 96–442, y 680–1026) free at rest in every scene; captions right of it.
6. Product footage ≥ 60 s; each product scene has its explainer (panel, callouts or chips).
7. The limits scene shows the product's own caveat slide, readable (≥ 2 s on the headline).
8. Transitions: none repeated back to back, ≥ 3 names, no complex one into a shot < 3 s.
9. Text ≥ 28 px; one coral emphasis per frame; Inter only.
10. Total length 3600 frames ± 30.

## FOOTAGE (for the capture agent)

Run the app from the product repo: `cd /home/weaver/Documents/30-hackathons/online/kiroxaws/frank
&& npm run dev` (app + room API on `http://localhost:5173`, no API key, all content invented).
Selectors below come from `tests/e2e/persona.mjs`, `tests/e2e/group.mjs` and `src/views/*.vue`.

Recorder settings: desktop takes at **viewport 1440×810, scale 2** (the app was tested at
1280×800 and 1366×680; 1440 fills the frame better than 1920 and stays sharp at 2× zoom).
Phone take at **390×844, scale 3**. Keep the mood theme at its default (on): mood posts of
levels 3–4 are excluded from the swipe until a human approves them, so only levels 1–2 can appear;
skip them quickly. Do not open the Catalog.

### Take A: solo flow (one long take, `public/capture/solo.mp4`)

| Mark | Action | Wait / hold | Used for (video s) |
|---|---|---|---|
| `home` | `goto /`, wait until `[data-testid=start-solo]` is enabled | 2500 ms on the hero (headline, camps art) | reveal, ~4 s |
| `start` | `click [data-testid=start-solo]` `{ zoom: true, nav: true }` | wait `[data-testid=like]` | reveal → swipe cut |
| `swipe` | posts 1–3 at human pace: wait 1800 ms on each; post 1 `next`; post 2 `click like {zoom:true, hold:1.5}`; post 3 `click share {zoom:true, hold:2}` (shows the "Share is a fake button" note) | — | swipe, ~7 s at rate 1 |
| `swipe-fast` | posts 4–40 persona logic: if text matches `/they\|proof\|coincidence\|bloc\|council\|vote/i` wait 2500 ms then `like`, else wait 300 ms then `next`. `rec.mark('post-20')` at post 20 | wait `.slide` after post 40 | swipe, ~8 s at rate 2 (posts ~20–30, the heated ones and the "N of 40" counter) |
| `mirror-learned` | deck step 1 | 2500 ms | mirror ~2 s |
| `mirror-lockin` | `click [data-testid=next]`; `moveTo('.slide svg')` (the curve chart; aim the zoom at its dashed marker and label, upper left of the chart) | 3500 ms | mirror ~4 s (the "By post N" headline and marker) |
| `mirror-narrowing` | next | 800 ms | cut or rate 2 |
| `mirror-tunnel` | next | 3000 ms | mirror ~3 s |
| `mirror-sides` | next | 3500 ms | mirror ~4 s |
| `mirror-end` | `click .segments button:last-child`, then `click [data-testid=finish]` ("Simulate 30 days") `{ nav: true }` | — | — |
| `sim-loading` | wait `[data-testid=city-0] canvas` (up to 60 s; the loader is cut) | — | cut |
| `sim-ready` | autoplay starts by itself (2.5 days/s, ~12 s to day 30) | wait until "Day 30" + 2000 ms | sim ~12 s at rate 1.5 |
| `sim-chrono` | optional: `page.selectOption('[data-testid=city-1] select', 'chronological')` (no popup on screen), hold 2500 ms | — | sim ~2 s |
| `to-report` | `click [data-testid=to-report]` `{ zoom: true, nav: true }` | wait `[data-testid=grade-infinite]` (cut the loader) | — |
| `report-grades` | — | 3500 ms; `moveTo .grades {zoom}` | report ~4 s |
| `report-extremes` | `click [data-testid=next]` | 3500 ms | report ~4 s (counter overlay re-states this value) |
| `report-caveat` | `click .segments [aria-label="Step 9"]` (caveat) | 5000 ms | limits ~6 s |
| `report-addictive` | `click .segments [aria-label="Step 12"]` (card "Addictive design": EU, 6 Feb 2026 / 10 Jul 2026, preliminary) | 3500 ms | report ~3 s |
| `report-profiling` | `click .segments [aria-label="Step 13"]` (card "Profiling", WSJ 2021, dwell time) | 3000 ms | optional cutaway for the swipe panel |
| `solo-end` | stop | — | — |

Never stop on step 10 (Escalation card); jumping from step 9 to 12 skips it. If the persona's tunnel slide headline and its numbers
disagree (in `shots/desktop-3-mirror-04-tunnel.png` the headline says "half" while the last-10
number is 30 %), do not zoom on that slide: hold it ≤ 1.5 s or cut it, and report it.

### Take B: group mode (`public/capture/host.mp4` + `public/capture/phone.mp4`)

Two recorders run at the same time (each launches its own browser; the room lives on the server):
the **host** recorder (1440×810) and the **phone** recorder (390×844, scale 3) for phone 0. Five
more phones are plain headless Playwright pages (not recorded), as in `tests/e2e/group.mjs`.

Setup on the host recorder: `page.route('**/api/info', r => r.fulfill({ json: { ips: [], port:
5173 } }))` so the lobby shows `localhost:5173`, not the machine's LAN IP.

| Mark | Page | Action | Wait / hold | Used for |
|---|---|---|---|---|
| `host-create` | host | `goto /#/host`, wait `[data-testid=create-room]`, `click {zoom:true}` | wait `[data-testid=room-code]`, read the code | — |
| `host-lobby` | host | — | 2000 ms on QR + code + count 0 | group ~3 s |
| `phone-join` | phone | `goto /#/join/<code>` | wait `[data-testid=join-count]`, 2000 ms | group ~2 s (phone frame) |
| `host-joined` | host | 5 headless phones join, 500 ms apart, so the count ticks 1 → 6 | wait count = 6, 1500 ms | group ~3 s |
| `host-start` | host | `click [data-testid=start] {zoom:true}` | — | — |
| `phone-swipe` | phone | posts 1–3 at 1500 ms each (like a divisive one), then fast persona logic | — | group ~2 s |
| `host-swiping` | host | all phones swipe 40 posts. **All 6 phones** follow the persona logic (like divisive posts after 1500 ms, else `next` after 150 ms) so the engagement half escalates while the remedies half stays capped; each phone then `click .segments button:last-child` and waits `[data-testid=room-wait]` | wait `done-count` = 6 | group, rate 2, ~2 s of the "finished" counter |
| `host-reveal` | host | `click [data-testid=reveal] {zoom:true}` | wait `[data-testid=reveal-banner]`, 3500 ms | group ~3 s |
| `host-intensity` | host | `click [data-testid=next]` | 3500 ms (bars: engagement vs remedies, this run's values) | group ~3 s |
| `host-city` | host | `click next` ×3 (tunnel, sides 800 ms each), city autoplays | until day 30 + 1500 ms | optional, rate 2 |
| `host-grades` | host | `click next` | 2500 ms | optional |
| `phone-reveal` | phone | after the host reveal, wait `text=You had the` | 3000 ms | group ~2 s |

Which phone gets which feed is hidden and balanced by the server; phone 0's final line may be
either feed. Both are fine; the scene shows whatever the run produced.

### Timing summary (video seconds per product scene and the footage they need)

| Scene | Video s | Footage needed (real time) | Rate |
|---|---|---|---|
| reveal | 5 | `home` 2.5 s + click | 1 |
| swipe | 15 | `swipe` ~7 s + 8 s from `post-20` on | 1, then 2 |
| mirror | 15 | learned 2 s, lockin 4 s, tunnel 3 s, sides 4 s (+ clicks) | 1 |
| sim | 15 | `sim-ready` → day 30 ~14 s, optional chrono 2.5 s | 1.5 |
| report | 14 | grades 4 s, extremes 4 s, addictive card 3.5 s | 1 |
| group | 15 | lobby 3, joined 3, phone 2–4, swiping 4 at 2×, reveal 3, intensity 3 | 1 / 2 |
| limits | 11 | caveat 5 s (held, spotlit, extended by the camera hold) | 1 |

Check `*.events.json`: every mark above present; zoom clicks: `start`, like, share, `to-report`,
`host-create`, `host-start`, `host-reveal`. Report the real values the run produced (lock-in post,
tunnel numbers, sides %, grades and scores, hardliners % and range, debrief intensity values) so
the storyboarder can write callouts from them.
