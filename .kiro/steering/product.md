---
inclusion: always
---
# Product: Feed Mirror

A transparent replica of an engagement feed. The user scrolls 40 invented posts, sees what the feed learned (mirror),
then becomes one person among 700 simulated agents for 30 days, under an infinite feed, a feed with remedies and a
chronological feed. A group mode runs the same experiment in a classroom: half the room gets each feed, unknowingly.

## Audience
1. Media-literacy teachers and prevention charities (group mode, 45-minute session). 2. The public, teens included (solo). 3. Researchers and regulators (exploration).

## Non-negotiable rules
- English everywhere: UI, posts, code, identifiers, comments, docs.
- Not a copy of any real platform's algorithm, not a prediction, not a diagnosis. Results compare mechanisms.
- Words: "exposure" and "association", never "cause". Never say a feed causes depression or that a chronological feed depolarises.
- Posts are original and written by hand. No real person, brand, party, medium or religion. No self-harm, suicide, diet methods, weight figures, sexual content, minors. Never the word "fictional" in a post. Extremes through tone, never through substance.
- Mood posts of levels 3-4 enter the swipe only after one-by-one human approval (`src/content/moodPending.ts`).
- Never model an agent "becoming depressed": the model simulates exposure, not mental state.
- The app works fully without any API key; nothing personal is stored or sent to third parties.
- In group mode, a participant must never learn which feed they got before the host's reveal.
- The mirror and results never invent a story: every sentence must follow from the numbers it shows.
