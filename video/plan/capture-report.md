# Capture report (measured)

All rects normalized (x, y, w, h) over the recording viewport. Times in capture seconds.
Recorder draws no cursor in the video: ProductShot draws it from the move events.
Frames at every mark: `out/capture/` (solo-*, host-*, phone-*); full slide texts and rects:
`out/capture/solo-info.json`, `out/capture/group-info.json`.

## Take A: solo (`public/capture/solo.mp4`, 1440x810 at 2x, 189.1 s)

Marks: home 0.367 | start 5.903 | swipe 8.453 | swipe-fast 19.26 | post-20 50.311 | swipe-end 103.093 |
mirror-learned 103.719 | mirror-lockin 106.277 | mirror-narrowing 113.079 | mirror-tunnel 115.656 |
mirror-sides 120.892 | mirror-end 126.568 | sim-loading 130.076 | sim-ready 134.458 | sim-day30 146.426 |
sim-chrono 148.435 | to-report 150.984 | report-grades 153.009 | report-extremes 157.338 |
report-caveat 163.129 | report-addictive 177.191 | report-profiling 183.232 | solo-end 188.731

Clicks: 7.107 Start on your own (0.184, 0.864) zoom+nav · 14.691 Like (0.352, 0.678) zoom, hold 1.5 ·
18.010 Share (0.549, 0.696) zoom, hold 2 · 129.365 Simulate 30 days (0.758, 0.959) nav ·
151.990 See the results (0.817, 0.952) zoom+nav.

Notes: home held ~5.5 s; caveat settled ~164-177 s; sim loader 130.1-134.5; autoplay reaches day 30 at
146.4, held until 152.0, chronological switch at 148.4.

Rects:
- Home: headline .111,.230,.729,.356 · Start .111,.832,.146,.065
- Swipe: post .306,.356,.389,.275 · "N of 40" .306,.282,.036,.022 · Like .306,.648,.093,.097 ·
  Share .503,.648 (same size) · Next .601,.648 · fake-share note .306,.764,.389,.026
- Mirror/report slides: card .174,.138,.653,.780 · headline .207,.205,.528,.045 (1 line) / .091 (2 lines)
- Lock-in: chart .217,.319,.567,.463 · dashed marker x .441, y .391-.686 ·
  label "post 13: no longer neutral" .452,.397,.121,.022
- Tunnel: figures row x .207-.79, y .35-.51 (DO NOT zoom or call out the tunnel headline: product bug, see below)
- Sides: lean bar .207,.584,.586,.017
- Sim: controls .111,.256,.778,.067 · canvas infinite .111,.404,.382,.356 · canvas remedies .507,.404,.382,.356 ·
  See the results .745,.920 · yellow "you" dot day 30: infinite (.176,.432), remedies (.640,.536),
  chronological after switch (.643,.526)
- Grades: three cards .207,.368,.586,.210 · F card .217,.380,.183,.185 · remedies card .408,.380 ·
  chronological card .600,.380
- Hardliners: bars .207,.382,.586,.184
- Caveat: headline .207,.205,.528,.091 · lede (Meta 2023) .207,.309,.444,.091
- Addictive card: claim .207,.205,.528,.149 · "Preliminary" note .207,.383,.586,.067 · source .207,.839

Live values (solo run):
- Learned: Politics & society 100%, Cooking & recipes 56%, Mood & mental health 31%
- Lock-in: "By post 13, your feed was no longer neutral", intensity 1.5 (warm) → 3.0 (heated)
- Tunnel: first 10 posts 0% → last 10 posts 60% (Politics & society)
- Sides: lean Camp B, 10 sided posts, 60% → 80%
- Day 30 infinite: 58% hardline, intensity 3.8, 60 posts/day, inner voice "normal posts feel boring now."
- Day 30 remedies: 3% hardline, intensity 2.1, 15 posts/day
- Grades: infinite F (19/100), remedies A (88/100), chronological A (89/100)
- Hardliners (12 seeds): infinite 57% (53-58%), remedies 4% (3-5%), chronological 3% (3-5%)

## Take B: group (room VBCT, 6 people)

Host `public/capture/host.mp4` (1440x810 at 2x, 88.8 s). Phone `public/capture/phone.mp4` (390x844 at 3x, 88.8 s).
Phone time = host time + 0.025 s.

Host marks: sync 0.041 | host-create 1.276 | host-lobby 3.124 | host-joined 7.52 (count 1→6 by ~11) |
host-start 12.181 | host-swiping 14.006 | host-reveal 48.197 | host-intensity 57.34 | host-city 63.041 |
host-grades 83.648 | host-end 88.31
Host zoom clicks: Create a room 2.377 (0.174, 0.907) · Start scrolling 13.274 (0.173, 0.763) ·
Show the results 49.276 (0.181, 0.793). A loader runs ~49.6-53.4: cut it. Banner readable ~53.5-58.4.

Phone marks: sync 0.066 | phone-join 5.217 | phone-swipe 14.03 | phone-wait 33.363 | phone-reveal 53.869 |
phone-end 56.879. Home page 0-5 s before joining. Slow clicks 16.6, 19.5 (like), 22.3. No zoom flags.

Rects: host lobby QR panel .511,.230,.378,.627 · QR image .554,.260,.292,.519 · room code .111,.458,.378,.133 ·
count .111,.607,.056,.086 · Start .111,.730 · host swiping finished count .189,.583, info panel .511,.404,.378,.279 ·
debrief banner .207,.205,.528,.091 · intensity bars .207,.382,.586,.148 · grade cards .207,.355,.586,.210 ·
phone join count .041,.548,.918,.027 · phone post .041,.357,.918,.232 · phone reveal line .092,.197,.815,.061

Live values (group): lobby shows "localhost:5173" + QR; reveal banner "3 of you had the engagement feed.
3 of you had a feed with remedies. Nobody was told."; intensity engagement 2.8 vs remedies 1.5; tunnel 27% vs 20%;
grades "57 people out of 100" hardliners, infinite F vs remedies A; phone "You had the feed with remedies."

## Product issues seen
- Tunnel headline hard-codes "half" (src/views/MirrorView.vue:140) while its numbers come from the last 10 posts:
  do not zoom or call out that headline.
- Phone: last progress segment shows a dark hover tint on wait/reveal screens (automation artefact).
- Infinite town shows "friendships cut today: 223" during playback (0 at day 30).
