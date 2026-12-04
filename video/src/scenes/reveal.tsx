// Reveal: the single lightning bolt as the light-leak clears, then the live home
// screen appears inside the chimera's mirror shape and expands to the full
// product frame (dramatic curve, 24 frames). Seams run along the frame's outer
// edge (never across the product text) for ~14 frames, then fade. The wordmark "Feed Mirror" rises from a mask
// above the frame and docks onto the app's own logo (top-left chrome); the
// camera then zooms on "Start on your own", which the zoom-through carries on.
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import type { Capture, CaptureRange, SceneProps } from '../types';
import type { Rect } from '../layout';
import { theme } from '../theme';
import { layout } from '../layout';
import { ease, ProductShot, Reveal } from '../kit';
import { Stitches } from '../components/Stitches';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const BAR = 38; // ProductShot browser bar

// The light-leak hard-cuts to this scene at its midpoint (22 frames -> frame 11).
const CUT = 11;
// Chimera's final mirror shape (outer box, bar included), scene px.
const MIRROR = { x: 733, y: 307, w: 830, h: 428 };
// Final product content rect: right of the facecam, clear of the captions band
// (two caption lines start near y 881) and of the wordmark above.
const FINAL: Rect = { x: 603, y: 250, w: 1088, h: 612 };
const EXPAND = { from: 20, frames: 24 };
const WORD_IN = 30;
const DOCK = { from: 96, frames: 22 };

// The page's own "Feed Mirror" logo text (normalized over the recording).
const LOGO = { x: (0.147 + 0.208) / 2, y: 0.053, w: 0.061 };

// The light-leak's overlay is drawn above this scene until its last frame
// (22), hottest right at the cut: the bolt strikes as the wash clears so it
// reads flat and full strength, sunshine with its 3 px ink outline.
const STRIKE = 14;

// Seams on the frame's outer edge only (never across the product text):
// already sewn at the cut, they ride the expanding frame, then fade.
const SEAM_FADE = { from: CUT + 14, frames: 8 };

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// Clicks keep their ripple but the camera is driven by `focus` below.
function flat(c: Capture): Capture {
  return { ...c, events: c.events.map((e) => (e.type === 'click' ? { ...e, zoom: false } : e)) };
}

/** Flat zig-zag bolt, sunshine with an ink outline, 260 px tall. */
const Bolt: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => {
  const f = useCurrentFrame();
  if (f < STRIKE || f > STRIKE + 16) return null;
  // On in 4 frames, hold 4, out in 8.
  const draw = interpolate(f - STRIKE, [0, 4], [0, 1], clamp);
  const out = interpolate(f - (STRIKE + 8), [0, 8], [0, 1], { ...clamp, easing: ease.gentle });
  return (
    <svg width={130} height={264} viewBox="-2 -2 130 264" style={{
      position: 'absolute', left: cx - 65, top: cy - 132, overflow: 'visible',
      clipPath: `inset(0 0 ${(1 - draw) * 100}% 0)`, opacity: 1 - out, transform: `scale(${1 - 0.1 * out})`,
    }}>
      <path d="M 34 0 L 112 0 L 78 98 L 126 98 L 22 260 L 50 140 L 0 140 Z"
        fill={theme.sunshine} stroke={theme.text} strokeWidth={3} strokeLinejoin="round" />
    </svg>
  );
};

export default function Scene({ spec }: SceneProps) {
  const f = useCurrentFrame();
  const cap = spec.capture!;
  // Same playback range; `to` extended so the Start zoom holds through the cut
  // (the zoom-through transition carries it into the swipe scene).
  const range: CaptureRange = { ...cap, data: flat(cap.data), to: 9.5 };
  const focus = [{ atS: 7.107, durationS: 1.2, x: 0.184, y: 0.864, scale: 3.0 }];

  // Patchwork -> product frame (outer box includes the browser bar).
  const k = interpolate(f, [EXPAND.from, EXPAND.from + EXPAND.frames], [0, 1], { ...clamp, easing: ease.dramatic });
  const outer = {
    x: lerp(MIRROR.x, FINAL.x, k),
    y: lerp(MIRROR.y, FINAL.y - BAR, k),
    w: lerp(MIRROR.w, FINAL.w, k),
    h: lerp(MIRROR.h, FINAL.h + BAR, k),
  };
  const rect: Rect = { x: outer.x, y: outer.y + BAR, w: outer.w, h: outer.h - BAR };
  const shown = interpolate(f, [CUT, CUT + 3], [0, 1], clamp);

  const seamO = interpolate(f, [SEAM_FADE.from, SEAM_FADE.from + SEAM_FADE.frames], [1, 0], { ...clamp, easing: ease.gentle });
  const r = 40; // keep the seams off the rounded corners
  const x0 = outer.x, y0 = outer.y, x1 = outer.x + outer.w, y1 = outer.y + outer.h;
  const edges = [
    { from: { x: x0 + r, y: y0 }, to: { x: x1 - r, y: y0 } },
    { from: { x: x1, y: y0 + r }, to: { x: x1, y: y1 - r } },
    { from: { x: x1 - r, y: y1 }, to: { x: x0 + r, y: y1 } },
    { from: { x: x0, y: y1 - r }, to: { x: x0, y: y0 + r } },
  ];

  // Wordmark: rises above the frame, then docks onto the app's logo.
  const dock = interpolate(f, [DOCK.from, DOCK.from + DOCK.frames], [0, 1], { ...clamp, easing: ease.dramatic });
  const dockFade = interpolate(f, [DOCK.from + DOCK.frames - 8, DOCK.from + DOCK.frames], [1, 0], clamp);
  const wordW = 720; // approx. rendered width at 132 px
  const word = { x: FINAL.x + FINAL.w / 2, y: 128 };
  const logo = { x: FINAL.x + LOGO.x * FINAL.w, y: FINAL.y + LOGO.y * FINAL.h + 6 };
  const wordScale = lerp(1, (LOGO.w * FINAL.w) / wordW, dock);
  const drift = Math.sin(f / 40) * 3;

  return (
    <AbsoluteFill style={{ opacity: shown }}>
      {/* Flat paper look: no drop shadow on the product card (spec). */}
      <style>{`.fm-reveal-flat * { box-shadow: none !important; } .fm-reveal-flat > div > div { box-shadow: 0 0 0 2px ${theme.line} !important; }`}</style>
      <div className="fm-reveal-flat" style={{ position: 'absolute', inset: 0 }}>
        <ProductShot capture={range} rect={rect} fit="cover" enter={false} tilt={2.5} focus={focus} />
      </div>

      {seamO > 0 && (
        <AbsoluteFill style={{ opacity: seamO }}>
          {edges.map((m, i) => (
            <Stitches key={i} from={m.from} to={m.to} delay={-60} frames={20} spacing={34} size={13} />
          ))}
        </AbsoluteFill>
      )}

      <Bolt cx={outer.x + outer.w / 2} cy={outer.y + outer.h / 2} />

      {f >= WORD_IN - 2 && dockFade > 0 && (
        <div style={{
          position: 'absolute', left: word.x - wordW, width: wordW * 2, top: word.y - 70,
          display: 'flex', justifyContent: 'center', opacity: dockFade,
          transform: `translate(${(logo.x - word.x) * dock}px, ${(logo.y - word.y) * dock + drift * (1 - dock)}px) scale(${wordScale})`,
          transformOrigin: '50% 70px',
        }}>
          <Reveal text="Feed Mirror" size={layout.type.hero} delay={WORD_IN} weight={500} />
        </div>
      )}
    </AbsoluteFill>
  );
}
