// Beat 7 "report" (climax): the graded verdict, then a real-world source.
//
// Two ranges of the solo take inside the scene's fixed length (14.4 s):
//   A  grades slide -> hardliners slide, stopped before the caveat click (164.22 s)
//   B  the "In real life · Addictive design" card (fully in at ~178.75 s, leaves at 184.26 s)
// Left rail (above the facecam zone) re-states only what the frame shows:
// the F grade (score 19 / 100), then the hardliners median 57% and range 53% to 58%.
// In B, the rail's grade card (model) is sewn to the source card (world).
import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import solo from '../../public/capture/solo.events.json';
import type { Capture, CaptureRange, SceneProps } from '../types';
import { layout } from '../layout';
import { theme } from '../theme';
import { Counter, ProductShot, ease, springs, useEnter, useExit, useSpring, type Callout, type Focus } from '../kit';
import { Stitches } from '../components/Stitches';
import { sceneDurationS } from '../lib/timeline';
import { cameraAt, cameraTransform, zoomRegions } from '../lib/camera';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const A_FROM = 152.4;
const A_TO = 164.15;
const A_FRAMES = 282;
const B_FROM = 178.75;
const B_TO = 184.2;

// Hero: zoom on the three grade cards lands at 1.6 s (scene frame 48), with the ding.
const FOCUS_A: Focus[] = [
  { atS: A_FROM + (48 / 30) * ((A_TO - A_FROM) / (A_FRAMES / 30)), durationS: 2.4, x: 0.5, y: 0.473, scale: 1.6 },
  { atS: 159.9, durationS: 2.6, x: 0.5, y: 0.47, scale: 1.6 },
];
// "Median over 12 runs": drawn here (not a kit callout) so the pill sits above the bar,
// beside the paragraph's short last line, with a vertical leader down to the bar's end.
const MEDIAN = { atS: 159.5, durationS: 2.6, text: 'Median over 12 runs', target: { x: 0.545, y: 0.4216 } };
// EC card: push into the claim, then pan down to the source line (fills 81.0-84.3 s).
const FOCUS_B: Focus[] = [
  { atS: 179.65, durationS: 0.9, x: 0.46, y: 0.28, scale: 1.4 },
  { atS: 181.4, durationS: 1.5, x: 0.52, y: 0.86, scale: 1.4 }, // card's left edge stays in view for the seam
];
const CALLOUTS_B: Callout[] = [{ atS: 181.2, durationS: 2.0, text: 'Source: European Commission', target: { x: 0.575, y: 0.863 }, side: 'right' }];

const RAIL = { x: layout.safe.x, w: 344 };

export default function Scene({ spec, facecam }: SceneProps) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const N = Math.round(sceneDurationS(spec) * fps);
  const B_FRAMES = N - A_FRAMES;
  const rect = layout.product({ headline: false, facecam });
  const data = solo as unknown as Capture; // both ranges come from the solo take
  const rangeA: CaptureRange = { dir: 'capture', data, from: A_FROM, to: A_TO, rate: (A_TO - A_FROM) / (A_FRAMES / fps) };
  const rangeB: CaptureRange = { dir: 'capture', data, from: B_FROM, to: B_TO, rate: (B_TO - B_FROM) / (B_FRAMES / fps) };
  const hardF = Math.round(((158.85 - A_FROM) / rangeA.rate!) * fps); // hardliners slide in

  // Screen position of a recording point under the camera of a range (seam end, median pill).
  const base = Math.min(rect.w / data.width, rect.h / data.height);
  const cw = data.width * base;
  const ch = data.height * base;
  const inA = f < A_FRAMES;
  const win = inA ? { from: A_FROM, to: A_TO } : { from: B_FROM, to: B_TO };
  const t = win.from + ((inA ? f : f - A_FRAMES) / fps) * (inA ? rangeA : rangeB).rate!;
  const cam = cameraAt(t, zoomRegions(data.events, win, undefined, inA ? FOCUS_A : FOCUS_B));
  const m = /translate\(([-\d.e]+)px, ([-\d.e]+)px\)/.exec(cameraTransform({ vw: rect.w, vh: rect.h, cw, ch, scale: cam.scale, focus: cam.focus }).transform)!;
  const toScreen = (p: { x: number; y: number }) => ({ x: rect.x + Number(m[1]) + p.x * cw * cam.scale, y: rect.y + Number(m[2]) + p.y * ch * cam.scale });

  // Seam: rail grade card (model) -> source card's left edge (world), in range B; follows the camera, kept inside the frame.
  const seamFrom = { x: RAIL.x + RAIL.w - 6, y: 360 };
  // The seam's end slides down the card's left edge as the camera pans from the claim to the source.
  const pan = interpolate(cam.focus.y, [FOCUS_B[0].y, FOCUS_B[1].y], [0, 1], clamp);
  const edge = toScreen({ x: 0.19, y: 0.29 + 0.41 * pan });
  const seamTo = { x: Math.max(rect.x + 8, edge.x), y: Math.max(rect.y + 8, edge.y) };

  return (
    <AbsoluteFill>
      <Sequence durationInFrames={A_FRAMES} layout="none">
        <ProductShot capture={rangeA} rect={rect} tilt={0} enter={false} focus={FOCUS_A} />
      </Sequence>
      <Sequence from={A_FRAMES} layout="none">
        <ProductShot capture={rangeB} rect={rect} tilt={0} enter={false} focus={FOCUS_B} callouts={CALLOUTS_B} />
      </Sequence>

      <div style={{ position: 'absolute', left: RAIL.x, top: rect.y - 38, width: RAIL.w }}>
        {f < hardF + 4 && <GradeCard delay={32} heroAt={42} exitAt={hardF - 12} big />}
        {f >= hardF - 4 && f < A_FRAMES + 2 && <HardlinersCard delay={hardF} exitAt={A_FRAMES - 12} />}
        {f >= A_FRAMES - 8 && <GradeCard delay={A_FRAMES - 6} heroAt={-1} exitAt={N + 100} label="In the model" />}
      </div>

      {inA && <MedianPill t={t} at={toScreen(MEDIAN.target)} />}

      {f >= A_FRAMES && <Stitches from={seamFrom} to={seamTo} bend={24} delay={A_FRAMES + 10} frames={20} />}
    </AbsoluteFill>
  );
}

/** Pill 40 px above the bar, up and right of the bar's end (clear of the paragraph), with a leader. Same look as the kit callout. */
const MedianPill: React.FC<{ t: number; at: { x: number; y: number } }> = ({ t, at }) => {
  const local = t - MEDIAN.atS;
  if (local < 0 || local > MEDIAN.durationS) return null;
  const e = ease.expoOut(Math.max(0, Math.min(1, local / 0.35, (MEDIAN.durationS - local) / 0.3)));
  const UP = 50; // dot (bar centre) -> pill bottom: 40 px above the bar's top
  const RIGHT = 235; // pill's left edge, past the end of the paragraph's first line
  const end = { x: RIGHT + 24, y: -UP };
  return (
    <div style={{ position: 'absolute', left: at.x, top: at.y, pointerEvents: 'none' }}>
      <svg style={{ position: 'absolute', left: 0, top: -UP, overflow: 'visible' }} width={RIGHT + 30} height={UP}>
        <line x1={0} y1={UP} x2={end.x * e} y2={UP + end.y * e} stroke={theme.accent} strokeWidth={2} />
      </svg>
      <div style={{ position: 'absolute', width: 14, height: 14, marginLeft: -7, marginTop: -7, borderRadius: 7, background: theme.accent, boxShadow: `0 0 0 ${8 * e}px ${theme.accentSoft}` }} />
      <div style={{
        position: 'absolute', bottom: UP, left: RIGHT, transform: `translateX(${(1 - e) * -16}px)`, whiteSpace: 'nowrap', opacity: e, filter: `blur(${(1 - e) * 6}px)`,
        padding: '10px 20px', borderRadius: theme.radius.card, background: theme.panel,
        boxShadow: `inset 0 0 0 1px ${theme.accent}`, fontFamily: theme.fontBody, fontWeight: 500, fontSize: 28, lineHeight: 1.2, color: theme.text,
      }}>{MEDIAN.text}</div>
    </div>
  );
};

const Card: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: RAIL.w, boxSizing: 'border-box', padding: '30px 34px 34px', borderRadius: theme.radius.mid, background: theme.panel, boxShadow: `inset 0 0 0 1px ${theme.line}`, ...style }}>
    {children}
  </div>
);

const label: React.CSSProperties = { fontFamily: theme.fontBody, fontSize: 28, lineHeight: 1.25, color: theme.muted };
const body: React.CSSProperties = { fontFamily: theme.fontBody, fontSize: 28, lineHeight: 1.3, color: theme.body };

/** Infinite feed grade: F (hero overshoot at `heroAt`) and its score, as on the grades slide. */
const GradeCard: React.FC<{ delay: number; heroAt: number; exitAt: number; big?: boolean; label?: string }> = ({ delay, heroAt, exitAt, big = false, label: top }) => {
  const f = useCurrentFrame();
  const enter = useEnter(delay, { from: 'left', distance: 30 });
  const exit = useExit(exitAt);
  const hero = useSpring(heroAt, springs.hero);
  const heroOn = heroAt < 0 ? 1 : hero;
  const size = big ? 200 : 120;
  const scoreDelay = heroAt < 0 ? delay + 6 : heroAt + 6;
  return (
    <Card style={{ ...enter, ...(f >= exitAt ? exit : {}) }}>
      {top && <div style={{ ...label, marginBottom: 6 }}>{top}</div>}
      <div style={{ ...label, color: theme.text, fontWeight: 500 }}>Infinite feed</div>
      <div style={{ height: size * 1.02, display: 'flex', alignItems: 'center' }}>
        <div style={{
          fontFamily: theme.fontDisplay, fontWeight: 500, fontSize: size, lineHeight: 1, letterSpacing: theme.tracking(size), color: theme.accent,
          opacity: interpolate(heroOn, [0, 0.25], [0, 1], clamp), transform: `scale(${0.4 + 0.6 * heroOn})`, transformOrigin: 'left center',
        }}>F</div>
      </div>
      <div style={{ ...body, display: 'flex', alignItems: 'baseline', gap: 8, opacity: interpolate(f, [scoreDelay, scoreDelay + 6], [0, 1], clamp) }}>
        score <span style={{ fontFamily: theme.fontDisplay, fontWeight: 500, fontSize: 48, letterSpacing: theme.tracking(48), color: theme.text }}>19</span> <span>/ 100</span>
      </div>
    </Card>
  );
};

/** Hardliners on the infinite feed: median and range, as on the slide. */
const HardlinersCard: React.FC<{ delay: number; exitAt: number }> = ({ delay, exitAt }) => {
  const f = useCurrentFrame();
  const enter = useEnter(delay, { from: 'left', distance: 30 });
  const exit = useExit(exitAt);
  const rangeIn = useEnter(delay + 30, { from: 'below', distance: 16 });
  return (
    <Card style={{ ...enter, ...(f >= exitAt ? exit : {}) }}>
      <div style={{ ...label, color: theme.text, fontWeight: 500 }}>Hardliners,<br />infinite feed</div>
      <div style={{ margin: '14px 0 10px' }}>
        <Counter value={57} suffix="%" size={120} delay={delay + 4} color={theme.accent} />
      </div>
      <div style={{ ...body }}>median of 12 runs</div>
      <div style={{ ...body, ...rangeIn, marginTop: 6 }}>range <span style={{ color: theme.text, fontWeight: 500 }}>53% to 58%</span></div>
    </Card>
  );
};
