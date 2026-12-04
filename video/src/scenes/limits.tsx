// Limits: the product's own caveat slide, calm. The camera holds the whole text
// column (nothing cut, ≥ 40 px of card around it) and the frame pushes in slowly
// across the scene. Ink underlines draw under the headline's key phrase while it
// is read; then the scene's only spotlight lands on the Meta 2023 sentence
// (Facebook / Instagram users, chronological feed) with an underline under
// "no measurable change in political attitudes."
import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { SceneProps, CaptureRange } from '../types';
import { theme } from '../theme';
import { layout, type Rect } from '../layout';
import { ease, ProductShot, type Focus, type Spotlight } from '../kit';
import { cameraAt, zoomRegions } from '../lib/camera';
import { captureTime } from '../lib/timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// The 'report-caveat' mark comes 1.1 s before the click that opens the caveat
// (164.22): start just after it so the previous slide never shows.
const START = 164.5;

// Base framing, reached during the flip and held to the end: scale 1.6 shows
// 62.5 % of the page (x .183-.808, y .158-.783): the whole text column (x .207-.784,
// ≥ 40 px clear on each side), from the eyebrow (y ~.18) to "Both are true… which
// way each mechanism pushes." The app header, progress row and footnote stay out.
const FOCUS: Focus[] = [{ atS: START + 0.45, durationS: 30, x: 0.4955, y: 0.47, scale: 1.6 }];
// The camera zooms out 0.9 s before the end of its window: extend the window past
// the scene so the framing holds to the last frame (the recording keeps playing).
const TAIL = 2;

// The frame sits at 95 % of the product rect and pushes 1.0 → 1.06 over the scene.
const BASE = 0.95;
const PUSH = 1.06;

// One spotlight: the Meta 2023 sentence, after the headline has been read.
const SPOTLIGHTS: Spotlight[] = [
  { atS: 169.0, durationS: 4.6, rect: { x: 0.197, y: 0.3, w: 0.464, h: 0.108 } },
];

// Underlines in recording coordinates (normalized), drawn at capture time `atS`.
const UNDERLINES = [
  { atS: 165.7, x0: 0.554, x1: 0.661, y: 0.252 }, // "It does not"
  { atS: 165.9, x0: 0.207, x1: 0.362, y: 0.302 }, // "predict people."
  { atS: 169.5, x0: 0.253, x1: 0.496, y: 0.4 }, // "no measurable change in political attitudes."
];

/** Same mapping as ProductShot's camera: normalized recording point → scene px. */
function project(rect: Rect, scale: number, focus: { x: number; y: number }, nx: number, ny: number) {
  const cl = (f: number, vis: number) => (vis >= 1 ? 0.5 : Math.min(1 - vis / 2, Math.max(vis / 2, f)));
  const fx = cl(focus.x, 1 / scale);
  const fy = cl(focus.y, 1 / scale);
  const tx = rect.w / 2 - fx * rect.w * scale;
  const ty = rect.h / 2 - fy * rect.h * scale;
  return { x: rect.x + tx + nx * rect.w * scale, y: rect.y + ty + ny * rect.h * scale };
}

export default function Scene({ spec, facecam }: SceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const base = spec.capture!;
  const len = captureTime(base.data, base.to) - captureTime(base.data, base.from);
  const cap: CaptureRange = { ...base, from: START, to: START + len + TAIL };
  const rate = cap.rate ?? 1;
  const t = START + (frame / fps) * rate;
  const full = layout.product({ headline: false, facecam });
  const rect: Rect = {
    x: full.x + (full.w * (1 - BASE)) / 2, y: full.y + (full.h * (1 - BASE)) / 2, w: full.w * BASE, h: full.h * BASE,
  };
  const regions = zoomRegions(cap.data.events, { from: START, to: START + len + TAIL }, undefined, FOCUS);
  const cam = cameraAt(t, regions);

  // Slow continuous push over the whole scene (gentle curve), about the frame centre.
  const push = interpolate(frame, [0, len * fps / rate], [1, PUSH], { ...clamp, easing: ease.gentle });

  return (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: `${rect.x + rect.w / 2}px ${rect.y + rect.h / 2}px` }}>
      {/* No ambient tilt: a calm, flat read, and the ink underlines stay on their words. */}
      <ProductShot capture={cap} rect={rect} tilt={0} focus={FOCUS} spotlights={SPOTLIGHTS} />
      <svg width={layout.width} height={layout.height} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        {UNDERLINES.map((u, i) => {
          const k = interpolate(frame - ((u.atS - START) / rate) * fps, [0, 18], [0, 1], { ...clamp, easing: ease.expoOut });
          if (k <= 0) return null;
          const a = project(rect, cam.scale, cam.focus, u.x0, u.y);
          const b = project(rect, cam.scale, cam.focus, u.x1, u.y);
          return <line key={i} x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * k} y2={b.y} stroke={theme.text} strokeWidth={3} strokeLinecap="round" />;
        })}
      </svg>
    </div>
  );
}
