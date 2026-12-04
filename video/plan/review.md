# Review, round 1 (critic)

Inputs viewed: report.md, scenes.png, cuts.png, video-sheet.png, extra frames from out/video.mp4
(10 fps scan + stills in out/review/critic/). Facecam zone (x 96–442, y 680–1026) scanned at
10 fps: only a 0.3 s pass at 41.6 s during the swipe → mirror push (acceptable, transitional).
No on-screen claim that the algorithm causes depression; no real person, brand or party seen
beyond the product's own sourced cards (EC "Addictive design" card, Meta caveat) and the
brief-approved hook.

## P0

1. P0 · group · t=95.0–100.9s · phone, right · The debrief phone shows the product's crisis box
   ("If you're going through a hard time… Suicide & Crisis Lifeline 988 … 116 123 … national
   suicide prevention line 3114") for about 5 s, and the flip into limits (100.4–100.9 s)
   magnifies it about 3× at the screen centre. The lobby phone (87–92 s) also shows the
   "low mood and loneliness" notice. Self-harm content on screen. → Crop the phone take to its
   top 45 % (header + "You had the feed with remedies." + first paragraph) and fill the rest of
   the bezel with the plain white phone background, or cover the box rect with a `theme.panel`
   card holding nothing; do the same for the lobby notice (keep "You're in." + first line).
   Re-check the flip's mid frames after the crop · keep the phone frame, the seam, the debrief
   bars and the flip transition itself.

## P1

2. P1 · chimera → reveal · t=21.5–22.7s · full frame · The light-leak is a soft radial
   yellow-green wash over the whole frame (reads as a glow blob, against the flat paper look);
   the bolt is pale, has no visible ink outline and is drawn under the wash, so the "single
   lightning" barely registers. Then the chimera seams cross the home headline "Your feed knows
   who you are in 40 posts" until about 22.7 s, striking through product text. → Draw the bolt
   above the wash at 100 % opacity with its 3 px `theme.text` outline (on in 4 frames, hold 4,
   out 8); cap the wash at intensity 0.5, flat (no radial falloff), 8 frames max; fade the seams
   out by frame 10 of the reveal or route them on the product frame's outer edge only · keep the
   home screen expanding from the patchwork and the "Feed Mirror" wordmark rise.

3. P1 · sim → report · t=71.8–71.9s · full frame · The push-cut adds a 2-frame yellow tint over
   the whole frame: a second flash, which breaks "lightning once" and reads as a glitch. → Remove
   the tint from push-cut (plain push, cream background) · keep the push direction and timing.

4. P1 · chimera · t=8.5–21.3s · centre · The six patches form a regular 3×2 grid of equal cards
   (banned "identical card grid"; spec says "never a grid"), and at 20.0–21.3 s they contract
   into a blank white rectangle with seams and no labels, which reads as an empty card, not a
   mirror. → Vary the patches: widths 300–420 px, rotations −3° to +3°, vertical offsets 20–40 px,
   overlaps of 12–20 px under the seams; contract into the close's mirror silhouette (circle +
   handle) and keep the six discipline names visible (title 30 px) until the lightning frame ·
   keep the one-seam-per-patch landing rhythm, the sfx per patch and "Six grafts. One model."

5. P1 · mirror / sim / report / limits · t=54–56s, 58–60s, ~77–79s, 101–110s · full frame ·
   Spotlights darken the rest of the frame to a mid grey (about #8a8a85). On cream paper it looks
   muddy and off-palette, and it is used four times, so it stops feeling special. In limits the
   dim also covers the headline being read. → Replace the dim with a cream veil (`theme.canvas` at
   65 % opacity over the non-target area, no darkening); keep spotlights only on "the side it
   fed" (mirror) and the Facebook / Instagram sentence (limits); in sim and report use the coral
   callout alone · keep the target's 1.08 scale and its coral outline.

6. P1 · limits · t=100.9–111.6s · product frame · About 7 s near-static (101.7–104.4 and
   105.1–108.8 s measured with no motion), plus a cropped frame: the left edge cuts "irror" and
   "sults, day 30", the right edge cuts "which". It reads as a slide. → Reframe so the whole
   browser frame sits inside with ≥ 40 px margin (scale ≈ 0.92 of the current); add a slow push
   1.0 → 1.06 over the scene (gentle curve); at ~105 s move the spotlight from the headline to
   the Facebook / Instagram sentence and draw the 3 px ink underline under "no measurable change"
   · keep the caveat slide, its text and the flip in.

7. P1 · mirror / sim / report / group · t=50.6–53.8s, 62.6–66.5s, 81.0–84.3s, 87.3–90.3s ·
   product frame · Four 3–4 s stretches with nothing visibly moving (the ambient tilt is not
   perceptible; only the captions change). → Tunnel: push 1.0 → 1.1 toward the "0% → 60%" row
   from 50.6 s. Sim: zoom 1.6× on the infinite-feed town with the yellow "you" dot at 62.6 s,
   hold 2 s, out. Report EC card: the card's lower half is empty white; zoom 1.4× on the text
   block at 81.0 s and start the model ↔ world seam there. Group lobby: zoom 1.8× on the room
   count as it ticks, at 87.5 s. Make the tilt visible (2.5° X / 3° Y as specced) · keep the
   existing callouts and captions.

## P2

8. P2 · mirror · t=46–54s · product frame · The tunnel slide's headline ("From post 16, half of
   what you saw…") sits fully legible above "0% → 60%" for about 3 s: not emphasised, but the
   "half" vs 60 % contradiction is readable. The header "The tunnel" also shows at 50 s while the
   product is still on the Variety slide, and the lock-in zoom clips the y-axis labels ("eated",
   "entle") at 46–48 s. → Frame the tunnel zoom on the numbers row so the headline is outside the
   crop; switch the overlay header on the product's slide change; shift the lock-in zoom 60 px
   right so axis labels stay whole · keep the "One idea left" callout on 60 % and the
   "post 13: no longer neutral" label.

9. P2 · swipe · t=26.5–29.0s · left panel · "How the feed reads you" lands as a big empty white
   card with only its title for about 2 s. → Start the bullets 6 frames after the panel lands
   (stagger 4) and size the card to its content (top-aligned, height grows as bullets land) ·
   keep the seam to the product frame and the "In the model" meter.

10. P2 · hook / chimera · t=0–21s · chips and patches · Labels under 28 px at full res: "TikTok's
    algorithm" box label, the three chips (≈ 26 px), patch eyebrows ("Neuroscience",
    "Experimental psychology") and years ("Schultz, 1997", "1971") at about 20–24 px. → Set all
    to 28 px (`layout.type.label` 28), muted stone stays · keep the coral question mark and chip
    stagger.

11. P2 · report · t=77–80s · bar chart · The "Median over 12 runs" callout pill covers the end of
    the infinite-feed bar; also the sim overlay says "58% hardline" (one run) while the report
    says 57 % (median), which can read as a contradiction. → Move the pill 40 px above the bar
    with its leader line; label the sim overlay "58% hardline, this run" · keep the 57 % counter
    and its range.

12. P2 · sim · t=56.5–58.5s · captions · The caption pages break "among seven / hundred people",
    splitting the number. → Break before "among": "Now you're the yellow dot" / "among seven
    hundred people, for thirty days." · keep caption size and position.

Verdict: fail (revise): one P0 (crisis-helpline content on the group phone, magnified by the flip).

# Review, round 2 (critic)

Inputs viewed: report.md, scenes.png, cuts.png, extra frames from out/video.mp4 in
out/review/critic2/ (10 fps over 84.5–101.5 s plus a phone-only crop strip 86–100 s, 30 fps over
the push-cut, 10 fps over the light-leak, 2 fps over mirror / sim / report / limits, motion-diff
scan at 5 fps, facecam-zone scan at 10 fps).

Sensitive-content check (10 fps, 84.5–101.5 s, phone crop zoomed): lobby phone shows only
"You're in." + its first paragraph + "people in the room"; feed takes show invented posts and the
buttons; debrief phone shows only "You had the feed with remedies." + "Half of the room got the other
one without knowing it. Compare your mirror with your neighbour's." + "Back", rest of the screen
blank. The flip's mid frames (100.4–100.9 s) magnify only that text. No helpline number, no crisis
box, no "low mood" notice visible anywhere. Facecam zone: only the 0.3 s swipe → mirror pass at
41.6 s, as before.

## Round 1 items

1. P0 crisis box / low-mood notice (group, flip) · **fixed**.
2. P1 light-leak + bolt + seams over headline · **partly fixed**: bolt now above the wash with ink
   outline and reads clearly; seams now sit on the frame's outer edge (headline clean). The wash is
   still a radial yellow blob filling the whole frame at 21.6 s (no content visible for ~3 frames).
   Carried as P2 #2 below.
3. P1 push-cut yellow tint · **fixed** (plain push, no tint at 71.5–72.3 s).
4. P1 chimera grid + blank contraction · **fixed**: patches overlap under the seams with small
   rotations; they contract into the mirror silhouette with all six discipline names readable.
5. P1 grey spotlight dims · **fixed**: cream veil, used on "the side it fed" and the limits
   Facebook / Instagram sentence only.
6. P1 limits static + cropped · **partly fixed**: whole frame inside with margin, spotlight moves to
   the Facebook / Instagram sentence with the ink underline. The push is not perceptible (motion
   scan: 101.6–105.0 s and 105.2–109.4 s near-static) and the lower ~45 % of the card is empty
   white. Carried as P1 #1 below.
7. P1 static stretches · **mostly fixed**: sim now zooms on the yellow dot (57.5–60 s) and the stat
   row (62–66 s); report EC card scrolls to its source line; tunnel gets the "One idea left"
   callout. Group lobby (87–91 s) still has only the room count moving: P2 #3.
8. P2 tunnel headline / header / clipped axis · **fixed** for header and axis labels ("4 intense",
   "3 heated" whole); the "half of what you saw" headline still shows for ~0.5 s on the zoom-out at
   53.5 s, acceptable.
9. P2 swipe empty card · **fixed** (card sized to content, bullets land).
10. P2 labels < 28 px · **fixed** (box label, chips, eyebrows, years at ≥ 28 px full res).
11. P2 median pill + "this run" · **fixed**.
12. P2 caption split "seven / hundred" · **fixed** ("…yellow dot among 700" / "people, for thirty
    days.").

## New / remaining findings

### P1

1. P1 · limits · t=101.6–109.4s · product frame · Two near-static holds (3.4 s and 4.2 s, only
   the veil moves) on a card whose lower ~45 % is empty white, so it still reads as a slide. →
   Crop the frame to the text block (top 60 % of the card) and scale it up 1.25× so the three
   paragraphs fill the stage; run a visible push 1.0 → 1.08 over 101–111 s (ease in-out); keep the
   spotlight move at ~104 s and the underline · keep the caveat text, the cream veil and the flip in.

### P2

2. P2 · chimera → reveal · t=21.5–21.8s · full frame · The light-leak is still a radial yellow
   blob that hides everything for ~3 frames (reads as a glow, off the flat paper look). → Flat
   `theme.accent` wash at 0.45 opacity max, no radial falloff, 6 frames, product frame visible
   through it · keep the outlined bolt above the wash and its timing.
3. P2 · reveal · t=21.8–22.2s · headline · The bolt sits across "knows" / "40" of the home
   headline. → Move the bolt 120 px left (full res) to strike the frame's top-left seam corner ·
   keep size, outline and the 4/4/8 frame rhythm.
4. P2 · group · t=87.3–91.0s and 93.6–96.2s · product frame · Lobby: only the room count changes;
   debrief "3 of you had the engagement feed" slide holds 2.6 s still. → Zoom 1.5× on the room count
   at 87.5 s (hold to 90 s, out); at 93.6 s draw the 3 px ink underline under "Nobody was told." ·
   keep the phone side, its cropped screens and the whip-pan in.

Verdict: pass (no P0). Remaining P1: limits static hold with empty lower card (101.6–109.4 s).
