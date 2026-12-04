// Beat 6 "sim": the two towns playing to day 30 (product right, 62%), explainer
// panel "One town, three feeds" on the left, sewn to the product frame.
//
// The infinite-feed dots climb to the top band in the first 0.7 s of the take
// (134.5-135.2 s), mostly hidden by the iris. So the scene plays two ranges of
// the same take: the climb slowed down (rate 0.4), then the rest to day 30 and
// the chronological switch (rate ~1.2). Range B's `from` is shifted back so its
// local frames match the scene frames (continuous tilt and camera).
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { CaptureRange, SceneProps } from '../types';
import { layout } from '../layout';
import { theme } from '../theme';
import { ProductShot, useEnter, useExit, ease, stagger, type Callout, type Focus } from '../kit';
import { Stitches } from '../components/Stitches';
import { cameraAt, cameraTransform, zoomRegions } from '../lib/camera';
import { captureTime, sceneDurationS } from '../lib/timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const A_FRAMES = 63; // slowed climb
const A_RATE = 0.4;
const TILT = 2;

// Measured "you" dot (infinite town) in capture seconds, normalized coords.
const DOT: [number, number, number][] = [
  [134.47, 0.233, 0.537], [134.6, 0.226, 0.509], [134.8, 0.215, 0.459], [135.0, 0.205, 0.436],
  [135.2, 0.2, 0.433], [135.5, 0.194, 0.432], [136, 0.186, 0.432], [137, 0.182, 0.432],
  [138, 0.18, 0.432], [142, 0.178, 0.432], [146.5, 0.176, 0.432],
];
const dotAt = (t: number) => {
  const ts = DOT.map((d) => d[0]);
  return {
    x: interpolate(t, ts, DOT.map((d) => d[1]), clamp),
    y: interpolate(t, ts, DOT.map((d) => d[2]), clamp),
  };
};

const DAY30 = 146.426;
const CHRONO = 148.435;

// Camera: "you" close-up; then a 1.5x look at the infinite town's cloud panning to the
// remedies town's cloud while the days run (fills the former static span, 140-145 s);
// then the hardline stats of each town (pan left -> right).
const FOCUS: Focus[] = [
  { atS: 136.6, durationS: 2.2, x: 0.24, y: 0.47, scale: 2.6 },
  { atS: 140.7, durationS: 1.4, x: 0.29, y: 0.58, scale: 1.5 },
  { atS: 142.9, durationS: 1.2, x: 0.69, y: 0.58, scale: 1.5 },
  { atS: 145.9, durationS: 1.1, x: 0.24, y: 0.77, scale: 2.8 },
  { atS: 147.5, durationS: 0.45, x: 0.63, y: 0.77, scale: 2.8 },
];
const CALLOUTS: Callout[] = [
  { atS: 134.9, durationS: 1.2, text: 'Climbing to the top', target: { x: 0.3, y: 0.468 }, side: 'right' },
  { atS: 136.4, durationS: 2.3, text: 'you', target: { x: 0.229, y: 0.44 }, side: 'right' },
];

const ROWS = [
  { name: 'Infinite feed', color: theme.coral, text: 'Up to 60 posts a day', stat: '58%', note: 'this run' },
  { name: 'Feed with remedies', color: theme.grass, text: 'Intensity capped, themes mixed, the other side shown, breaks', stat: '3%' },
  { name: 'Chronological feed', color: theme.sky, text: 'Latest first', stat: '3%' },
];

export default function Scene({ spec, facecam }: SceneProps) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cap = spec.capture!;
  const N = Math.round(sceneDurationS(spec) * fps);
  const S = captureTime(cap.data, cap.from);
  const END = captureTime(cap.data, cap.to);
  const aTo = S + (A_FRAMES / fps) * A_RATE;
  const bRate = (END - aTo) / ((N - A_FRAMES) / fps);
  const bFrom = aTo - (A_FRAMES / fps) * bRate;
  const rangeA: CaptureRange = { ...cap, from: S, to: aTo, rate: A_RATE };
  const rangeB: CaptureRange = { ...cap, from: bFrom, to: END, rate: bRate };
  const inA = f < A_FRAMES;
  const t = inA ? S + (f / fps) * A_RATE : bFrom + (f / fps) * bRate;
  const frameAt = (ct: number) => (ct - bFrom) / bRate * fps; // scene frame of a capture time in range B

  const { productRect, panelRect } = layout.split({ side: 'right', ratio: 0.62, facecam });

  // Screen position of the "you" dot under the camera of range B, for the sunshine ring.
  const regions = zoomRegions(cap.data.events, { from: bFrom, to: END }, undefined, FOCUS);
  const cam = cameraAt(t, regions);
  const base = Math.min(productRect.w / cap.data.width, productRect.h / cap.data.height);
  const cw = cap.data.width * base;
  const ch = cap.data.height * base;
  const tr = cameraTransform({ vw: productRect.w, vh: productRect.h, cw, ch, scale: cam.scale, focus: cam.focus });
  const m = /translate\(([-\d.e]+)px, ([-\d.e]+)px\)/.exec(tr.transform)!;
  const dot = dotAt(t);
  const ringX = productRect.x + Number(m[1]) + dot.x * cw * cam.scale;
  const ringY = productRect.y + Number(m[2]) + dot.y * ch * cam.scale;
  const ringIn = interpolate(f, [frameAt(136.3), frameAt(136.3) + 10], [0, 1], { ...clamp, easing: ease.expoOut });
  const ringOut = interpolate(f, [frameAt(138.6), frameAt(138.6) + 10], [1, 0], clamp);
  const ringK = Math.min(ringIn, ringOut);
  const ringR = 0.0135 * cw * cam.scale + 6;

  // Underline the feeds on screen: infinite (left) always; right town = remedies, then chronological.
  const chronoF = frameAt(CHRONO);
  const day30F = frameAt(DAY30);
  const under = [
    interpolate(f, [26, 44], [0, 1], { ...clamp, easing: ease.expoOut }),
    Math.min(interpolate(f, [32, 50], [0, 1], { ...clamp, easing: ease.expoOut }), interpolate(f, [chronoF, chronoF + 12], [1, 0], { ...clamp, easing: ease.expoOut })),
    interpolate(f, [chronoF + 4, chronoF + 22], [0, 1], { ...clamp, easing: ease.expoOut }),
  ];
  const statIn = [day30F, day30F + 6, chronoF + 10];
  const statOut = [Infinity, chronoF, Infinity]; // remedies leaves the screen at the switch

  const shot = (range: CaptureRange, enter: boolean) => (
    <ProductShot capture={range} rect={productRect} tilt={TILT} enter={enter} focus={FOCUS} callouts={CALLOUTS} />
  );

  // Seam from the panel title to the product frame's top-left margin.
  const seamFrom = { x: panelRect.x + panelRect.w - 72, y: 172 };
  const seamTo = { x: productRect.x + 46, y: productRect.y + 70 };

  return (
    <AbsoluteFill>
      {inA ? shot(rangeA, true) : shot(rangeB, false)}

      {ringK > 0 && (
        <div style={{
          position: 'absolute', left: ringX - ringR, top: ringY - ringR, width: ringR * 2, height: ringR * 2, borderRadius: '50%',
          border: `5px solid ${theme.sunshine}`, boxShadow: `0 0 0 2px ${theme.text}`,
          opacity: ringK, transform: `scale(${1.6 - 0.6 * ringK})`,
        }} />
      )}

      <div style={{ position: 'absolute', left: panelRect.x, top: 150, width: panelRect.w }}>
        <Title delay={2} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, marginTop: 40 }}>
          {ROWS.map((r, i) => (
            <Row key={r.name} row={r} delay={8 + stagger(i, 6)} underline={under[i]} statIn={statIn[i]} statOut={statOut[i]} />
          ))}
        </div>
      </div>

      <Stitches from={seamFrom} to={seamTo} bend={-30} delay={22} frames={20} />
    </AbsoluteFill>
  );
}

const Title: React.FC<{ delay: number }> = ({ delay }) => {
  const st = useEnter(delay, { from: 'left', distance: 30 });
  const size = layout.type.title;
  return (
    <div style={{ ...st, fontFamily: theme.fontDisplay, fontWeight: 500, fontSize: size, letterSpacing: theme.tracking(size), color: theme.text, lineHeight: 1.1 }}>
      One town, three feeds
    </div>
  );
};

const Row: React.FC<{ row: (typeof ROWS)[number]; delay: number; underline: number; statIn: number; statOut: number }> = ({ row, delay, underline, statIn, statOut }) => {
  const f = useCurrentFrame();
  const st = useEnter(delay, { from: 'left', distance: 30 });
  const stIn = useEnter(statIn, { from: 'scale', frames: 16 });
  const stOut = useExit(Number.isFinite(statOut) ? statOut : 1e9);
  const showStat = f >= statIn && f < statOut + 12;
  const accent = row.name === 'Infinite feed';
  return (
    <div style={{ ...st, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 62 }}>
        <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 12, padding: '8px 22px 8px 16px', borderRadius: theme.radius.control, background: theme.panel, boxShadow: `inset 0 0 0 1px ${theme.line}` }}>
          <div style={{ width: 18, height: 18, borderRadius: 9, background: row.color }} />
          <span style={{ fontFamily: theme.fontBody, fontWeight: 500, fontSize: 30, color: theme.text }}>{row.name}</span>
          <div style={{ position: 'absolute', left: 16, right: 22, bottom: -10, height: 3, borderRadius: 2, background: theme.text, transform: `scaleX(${underline})`, transformOrigin: 'left' }} />
        </div>
        {showStat && (
          <div style={{ ...stIn, ...(f >= statOut ? stOut : {}), display: 'flex', alignItems: 'note' in row ? 'center' : 'baseline', gap: 10 }}>
            <span style={{ fontFamily: theme.fontDisplay, fontWeight: 500, fontSize: 52, letterSpacing: theme.tracking(52), color: accent ? theme.accent : theme.text, fontVariantNumeric: 'tabular-nums' }}>{row.stat}</span>
            {'note' in row ? (
              // Single-run figure; the report shows the median of 12 runs (57%).
              <span style={{ display: 'flex', flexDirection: 'column', fontFamily: theme.fontBody, fontSize: 28, lineHeight: 1.1, color: theme.muted }}>
                <span>hardline</span><span>{row.note}</span>
              </span>
            ) : (
              <span style={{ fontFamily: theme.fontBody, fontSize: 28, color: theme.muted }}>hardline</span>
            )}
          </div>
        )}
      </div>
      <div style={{ fontFamily: theme.fontBody, fontSize: 28, lineHeight: 1.3, color: theme.body, paddingLeft: 4 }}>{row.text}</div>
    </div>
  );
};
