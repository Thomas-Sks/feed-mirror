# Brief: Feed Mirror video (Kiroween, Frankenstein track)

The user approved everything in advance and asked for autonomous execution.

## Goal
Make judges and viewers feel what a recommendation feed does to a person, show that Feed Mirror
makes it visible and measurable, and show the "chimera": six disciplines stitched into one model.

## Audience and channel
Kiroween judges (Potential Impact, Technological Implementation, Design, Innovation) and a general
audience. Submission video.

## Output
- 16:9 only, 1920x1080, 30 fps. **Length: 120 s** (± 1 s).
- Captions burned in from the script (`captions: 'script'`).
- Presenter webcam bottom-left, recorded after the cut: reserve the zone (`facecam.reserve: true`).
  The script is the voice-over the presenter reads.

## Story
1. Hook: nobody knows TikTok's real algorithm. With what is public, what leaked and what the
   European Commission holds against it, we can build a transparent mirror.
2. The chimera: six grafts stitched into one model (README "The chimera" table: reward prediction
   error / neuroscience, Schelling segregation / sociology, bounded confidence / opinion dynamics,
   adaptive recommender / computer science, dwell time and a fake share button / experimental
   psychology, Digital Services Act / regulation). Signature motif: animated stitches (Frankenstein
   seams) that join the grafts, reused through the video.
3. The real product, recorded live (no API key needed, all content is invented):
   swipe of 40 posts with the live attention / surprise gauge; the mirror (what it learned, lock-in,
   tunnel, polarisation); 30 days among 700 agents (infinite feed vs feed with remedies vs
   chronological); the report (grade A to F, ranges over 12 seeds, sourced "In real life" cards).
   Every screen gets an explainer panel.
4. Group mode: host projects a QR code, half of the room gets the engagement feed and half the
   remedies feed without knowing it, the debrief compares the two real halves.
5. Honest limits: a model of mechanisms, not a prediction or a copy of a real algorithm; the
   chronological-feed nuance (Meta 2023).
6. Close: Feed Mirror, one line, URL placeholder.

## Look
The product's own design system (`src/style.css`): "warm storybook on cream paper". Cream paper
`#f5f1e4` canvas, white rounded cards (radius 50), ink `#2c2e2a`, graphite `#55574f`, stone gray,
sandstone, hairline mist; fresh grass `#8ed462` main accent (main action); data colors camp A coral
`#ff705d` and camp B sky `#2ba0ff`; sunshine `#f5e211` for "you". One typeface (Inter), weight 500
for headings, tight tracking. The design system says no shadows and no gradients: keep the video
flat and paper-like (texture and grain are fine; no glossy glows). Frankenstein touch: stitched
seams (cross-stitches in ink), a lightning flash in sunshine/grass at the reveal only, restrained.

## Facts source
`README.md`, `BRIEF-v2-changes.md`, `src/content/`, `src/core/`, `shots/` for reference screens.
Use only numbers the app shows or the README states; label anything else.

## Product and data
`npm run dev` serves the app and room API on http://localhost:5173. No API key needed. Group mode
needs a host page and several phone pages (see `tests/e2e/group.mjs`). Persona flow in
`tests/e2e/persona.mjs`.
