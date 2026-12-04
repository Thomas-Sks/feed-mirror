// Mirror: the live mirror deck, full frame. Hero: the camera pushes onto the
// lock-in chart's dashed "post 13: no longer neutral" marker. Coral callouts on
// the marker and on the tunnel's big number (never on the tunnel headline: the
// product hard-codes "half" there). Explainer: an 8-segment ribbon above the
// frame mirrors the deck progress, the visited segment lighting grass, with the
// step's plain-language name beside it.
import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { SceneProps } from '../types';
import { theme } from '../theme';
import { layout } from '../layout';
import { ease, ProductShot, useEnter, type Callout, type Focus, type Spotlight } from '../kit';
import { captureTime } from '../lib/timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Slide changes in the solo take (capture seconds): the "Next" clicks.
const SLIDES = [
  { from: 0, label: 'What it understood' }, // step 1, from 'mirror-learned'
  { from: 107.36, label: 'Where it stopped being neutral' }, // step 2, lock-in
  // Step 3 (variety chart, still marked "post 13") keeps the lock-in label so the
  // header only changes when the product shows the tunnel slide.
  { from: 114.13, label: 'Where it stopped being neutral' }, // step 3, variety narrowing
  { from: 116.7, label: 'The tunnel' }, // step 4, tunnel figures
  { from: 121.89, label: 'The side it fed' }, // step 5, taking sides
];
const SEGMENTS = 8;

// Hero zoom: scale 2.5 on rect.w 1354 = 1.76x on screen; the visible 40 % window
// (x .235-.635, y .34-.74) holds the y-axis labels whole (from x ~.25), the dashed
// marker (x .441, y .391-.686) and its label (to x .573).
// Tunnel zoom: scale 2.3 (visible 43.5 %) on the figures row (0% x .217 → callout
// end ~.60, y .39-.50); the window starts at y ~.30, between the headline (last line ends .29)
// and the subtitle (.315): the whole headline, with the product's "half", is out of frame.
// Zoom in as the slide lands (116.7), out before the sides click (121.89).
const TUNNEL = { start: 117.6, end: 120.95 };
const FOCUS: Focus[] = [
  { atS: 108.4, durationS: 4.2, x: 0.435, y: 0.54, scale: 2.5 },
  { atS: TUNNEL.start, durationS: TUNNEL.end - TUNNEL.start, x: 0.41, y: 0.52, scale: 2.3 },
];

const CALLOUTS: Callout[] = [
  { atS: 108.7, durationS: 3.6, text: 'No longer neutral here', target: { x: 0.441, y: 0.5 }, side: 'left' },
  // Right of the "60%" figure, inside the figures row (y .35-.51), clear of the headline.
  { atS: 117.6, durationS: 3.5, text: 'One idea left', target: { x: 0.515, y: 0.445 }, side: 'right' },
];

// Taking sides: the lean bar and its camp labels. The scene's only spotlight.
const SPOTLIGHTS: Spotlight[] = [{ atS: 122.5, durationS: 3.3, rect: { x: 0.195, y: 0.565, w: 0.61, h: 0.075 } }];

const Ribbon: React.FC<{ t: number; toFrame: (s: number) => number; x: number; w: number }> = ({ t, toFrame, x, w }) => {
  const frame = useCurrentFrame();
  const enter = useEnter(2, { from: 'below', distance: 24 });
  const step = SLIDES.reduce((n, s, i) => (t >= s.from ? i : n), 0);
  const segW = 64;
  const gap = 10;
  const barW = SEGMENTS * segW + (SEGMENTS - 1) * gap;
  // The label rises from a mask when its text changes.
  let labelStep = step;
  while (labelStep > 0 && SLIDES[labelStep - 1].label === SLIDES[step].label) labelStep--;
  const labelStart = labelStep === 0 ? 2 : toFrame(SLIDES[labelStep].from);
  const lk = interpolate(frame - labelStart, [0, 16], [0, 1], { ...clamp, easing: ease.expoOut });
  return (
    <div style={{ position: 'absolute', left: x, top: 58, width: w, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...enter }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, overflow: 'hidden', height: 44 }}>
        <div style={{ fontFamily: theme.fontBody, fontWeight: 500, fontSize: 30, color: theme.muted, letterSpacing: theme.tracking(30), lineHeight: '44px' }}>The mirror</div>
        <div style={{
          fontFamily: theme.fontBody, fontWeight: 500, fontSize: 30, color: theme.text, letterSpacing: theme.tracking(30), lineHeight: '44px',
          transform: `translateY(${(1 - lk) * 44}px)`, opacity: lk, filter: `blur(${(1 - lk) * 6}px)`,
        }}>{SLIDES[step].label}</div>
      </div>
      <div style={{ display: 'flex', gap, width: barW }}>
        {Array.from({ length: SEGMENTS }, (_, i) => {
          const litAt = i === 0 ? 2 : i < SLIDES.length ? toFrame(SLIDES[i].from) : Infinity;
          const fill = i <= step ? interpolate(frame - litAt, [0, 14], [0, 1], { ...clamp, easing: ease.expoOut }) : 0;
          return (
            <div key={i} style={{ position: 'relative', width: segW, height: 12, borderRadius: 6, background: theme.elevated, overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, borderRadius: 6, background: theme.grass }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default function Scene({ spec, facecam }: SceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cap = spec.capture!;
  const from = captureTime(cap.data, cap.from);
  const rate = cap.rate ?? 1;
  const t = from + (frame / fps) * rate;
  const toFrame = (s: number) => ((s - from) / rate) * fps;
  const rect = layout.product({ headline: false, facecam });
  // Slow push on the whole frame while the tunnel zoom holds (1.0 → 1.045), eased
  // back as the camera zooms out: the figures row never sits still.
  const push = t <= TUNNEL.end
    ? interpolate(t, [TUNNEL.start - 0.6, TUNNEL.end], [1, 1.045], { ...clamp, easing: ease.gentle })
    : interpolate(t, [TUNNEL.end, TUNNEL.end + 0.9], [1.045, 1], { ...clamp, easing: ease.gentle });
  return (
    <>
      <Ribbon t={t} toFrame={toFrame} x={rect.x} w={rect.w} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: `${rect.x + rect.w / 2}px ${rect.y + rect.h * 0.45}px` }}>
        <ProductShot capture={cap} rect={rect} focus={FOCUS} callouts={CALLOUTS} spotlights={SPOTLIGHTS} />
      </div>
    </>
  );
}
