// Runtime storyboard: plain data only (no React), so scripts can compute
// timings. Derived from plan/storyboard.json by the storyboarder.
//
// Durations = script beat + incoming transition overlap (138 frames in all),
// so the placed total is 3600 frames = 120 s.
//
// Product scenes use durationS until the captures exist in public/capture/.
// When they land, uncomment the imports and helper below, switch each scene to
// its TODO capture(...) range, then pick `rate` (≤ 2) so the length stays the
// same and re-run `npm run check`.
//
import solo from '../public/capture/solo.events.json';
import type { Capture, Storyboard } from './types';
const capture = (data: unknown, from: string | number, to: string | number, rate = 1) =>
  ({ dir: 'capture', data: data as Capture, from, to, rate });
const M = (name: string) => (solo as unknown as Capture).events.find((e) => e.type === 'mark' && e.name === name)!.t;
/** Range of `len` seconds of screen time ending at `to` (rate 1). */
const ending = (to: number, len: number) => capture(solo, to - len, to, 1);
/** Range [from, to] played at the rate that makes it last `len` seconds. */
const fit = (from: string, to: string | number, len: number) => {
  const t = typeof to === 'number' ? to : M(to);
  return capture(solo, from, t, (t - M(from)) / len);
};

export const storyboard: Storyboard = {
  fps: 30,
  targetS: 120,
  facecam: { reserve: true },
  captions: 'script',
  sound: { transitions: true, clicks: true, volume: 0.35 },
  scenes: [
    {
      id: 'hook',
      durationS: 9,
      say: "Nobody knows TikTok's real algorithm. What's public, what leaked and Europe's case against it are enough for a mirror.",
    },
    {
      id: 'chimera',
      durationS: 13.467,
      transition: { name: 'mask-wipe' },
      say: 'We stitched six grafts into one model: neuroscience, two sociology models, a recommender, a psychology experiment and European law.',
      // One switch per graft seam completing (patches land every 54 frames from frame 30), -4 dB.
      sfx: [1.67, 3.47, 5.27, 7.07, 8.87, 10.67].map((atS) => ({ atS, kind: 'switch' as const, volume: 0.63 })),
    },
    {
      id: 'reveal',
      // Home held, then the 'Start on your own' click (7.107 s, zoom + nav).
      capture: ending(7.533, 5.733),
      transition: { name: 'light-leak' },
      say: "It's alive: Feed Mirror. Forty posts, thirty days.",
    },
    {
      id: 'swipe',
      // TODO two sub-ranges inside the scene, keep durationS:
      //   capture(solo, 'swipe', 'swipe-fast', 1)  (~7 s: posts 1-3, like + share zooms)
      //   capture(solo, 'post-20', <post-20 + 16 s>, 2)  (~8 s: heated posts, "N of 40")
      durationS: 15.467,
      transition: { name: 'zoom-through' },
      say: 'Scroll forty invented posts. The feed picks each one from what you like, what you skip and how long you stay. A post that pays off raises what it expects next.',
    },
    {
      id: 'mirror',
      capture: fit('mirror-learned', 'mirror-end', 15.533),
      transition: { name: 'push' },
      say: 'Then the mirror. What it decided you like. The post where it stopped being neutral. The one idea it narrowed you to, and the side it fed.',
    },
    {
      id: 'sim',
      // Day 30 reached at 146.4, chronological switch at 148.4; stop before the results click.
      capture: fit('sim-ready', 151.5, 15.6),
      transition: { name: 'iris' },
      say: "Now you're the yellow dot among 700 people, for thirty days. Same people, same start. Only the feed changes: infinite, with remedies, or chronological.",
    },
    {
      id: 'report',
      // TODO two sub-ranges inside the scene, keep durationS:
      //   capture(solo, 'report-grades', 'report-caveat', 1)  (grades + hardliners, ~8 s)
      //   capture(solo, 'report-addictive', 'report-profiling', 1)  ("Addictive design" card, ~3.5 s)
      durationS: 14.4,
      transition: { name: 'push-cut' },
      say: 'The report grades each feed from A to F, with ranges over twelve random runs, and every real-life claim comes with its source.',
      sfx: [{ atS: 1.6, kind: 'ding' }], // the F grade landing
    },
    {
      id: 'group',
      // TODO host + phone composite, keep durationS:
      //   capture(host, 'host-lobby', 'host-start', 1), capture(host, 'host-swiping', 'host-reveal', 2),
      //   capture(host, 'host-reveal', 'host-city', 1);
      //   capture(phone, 'phone-join', 'phone-swipe', 1), capture(phone, 'phone-reveal', <+3 s>, 1)
      durationS: 15.4,
      transition: { name: 'whip-pan' },
      say: 'In a class or workshop, the host projects a QR code. Half the room gets the engagement feed, half the remedies, and nobody knows. The debrief compares the two real halves.',
    },
    {
      id: 'limits',
      // Caveat slide (Meta 2023 line), settled 164-177 s.
      capture: capture(solo, M('report-caveat') + 1.37, M('report-caveat') + 12.97, 1),
      transition: { name: 'flip' },
      say: "It models mechanisms: no prediction, no copy of a real algorithm. In 2023 studies, a chronological feed didn't measurably change attitudes.",
    },
    {
      id: 'close',
      durationS: 8.4,
      transition: { name: 'fade' },
      say: 'Feed Mirror. Forty posts to see your feed. Thirty days to see what it does.',
      sfx: [{ atS: 0.8, kind: 'ding' }], // wordmark landing
    },
  ],
};
