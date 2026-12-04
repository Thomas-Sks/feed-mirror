// Swipe (split, product right 62 %): the live feed from the solo take in two
// stretches. A (rate 1): post 1 with a zoom on the "1 of 40" row, then the Like
// (post 3) and Share (post 4) clicks in one zoom that pans between them.
// B (rate 2, from post 30): the heated part of the feed, "N of 40" climbing.
// Panel left (above the facecam), grafted to the frame by a short seam: "How the feed reads you",
// three points, and an "In the model" explainer meter (expected vs. got) that
// ticks on each like in the footage. The meter is a drawn explainer outside the
// product frame, never product UI (the app has no such gauge).
import React from 'react';
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { Heart, Share2, Timer } from 'lucide-react';
import solo from '../../public/capture/solo.events.json';
import type { Capture, CaptureRange, SceneProps } from '../types';
import { theme } from '../theme';
import { layout } from '../layout';
import { Bullets, ease, Marker, ProductShot, Reveal, Split, useEnter, type Focus } from '../kit';
import { Stitches } from '../components/Stitches';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const FPS = 30;

// Clicks keep their ripple; the camera is driven by `focus` (scales chosen for
// the 62 % split: on-screen magnification = scale x 1071 / 1920).
const data = solo as unknown as Capture;
const flatData: Capture = { ...data, events: data.events.map((e) => (e.type === 'click' ? { ...e, zoom: false } : e)) };

// A: posts 1-4 at rate 1 (capture 8.9 -> 19.3 = 312 frames).
const A_FROM = 8.9;
const A_TO = 19.3;
const A_FRAMES = Math.round((A_TO - A_FROM) * FPS);
const rangeA: CaptureRange = { dir: 'capture', data: flatData, from: A_FROM, to: A_TO, rate: 1 };
const focusA: Focus[] = [
  // "1 of 40 · The feed is measuring how long you stay" (whole row readable, 1.4x), ticks to 2 at 11.43.
  { atS: 10.2, durationS: 1.6, x: 0.5, y: 0.4, scale: 2.5 },
  // Like click (post 3), then pan to Share (post 4) with its "fake button" note (1.73x).
  { atS: 14.691, durationS: 1.5, x: 0.42, y: 0.67, scale: 3.1 },
  { atS: 18.01, durationS: 2, x: 0.47, y: 0.71, scale: 3.1 },
];

// B: from post 30 at rate 2 (capture 68.0 -> 78.13 = 152 frames); `to` is
// extended so the zoom holds through the scene's end (no zoom across the cut).
const B_FROM = 68.0;
const rangeB: CaptureRange = { dir: 'capture', data: flatData, from: B_FROM, to: B_FROM + 14, rate: 2 };
const focusB: Focus[] = [{ atS: B_FROM + 1.2, durationS: 20, x: 0.5, y: 0.5, scale: 2.1 }];

// Like clicks inside the shown footage -> scene frames (meter ticks).
const LIKE_A = 14.691;
const LIKE_B = 71.496; // the divisive post 30 (the like at 76.98 falls in the outgoing transition)
const likeFrames = [
  Math.round((LIKE_A - A_FROM) * FPS),
  A_FRAMES + Math.round(((LIKE_B - B_FROM) / 2) * FPS),
];
const SHARE_FRAME = Math.round((18.01 - A_FROM) * FPS);

// Panel timing (frames).
const PANEL_IN = 4;
const SEAM_AT = 12;
const B1 = PANEL_IN + 6; // first point lands with the card (no empty card)
const B2 = 120;
const METER_IN = 150;
const B3 = SHARE_FRAME - 12;

const hairline = `inset 0 0 0 1px ${theme.line}`;
// Meter labels: smaller than layout.type.label so the panel fits above the facecam.
const LABEL = 24;

/** Expected vs. got: on each like "got" jumps, then "expected" catches up. */
const Meter: React.FC = () => {
  const f = useCurrentFrame();
  const enter = useEnter(METER_IN, { from: 'below', distance: 24 });
  const rest = 0.22;
  let expected = rest;
  let got = rest;
  likeFrames.forEach((lf) => {
    const before = expected;
    const peak = Math.min(0.95, before + 0.42);
    const jump = interpolate(f - lf, [0, 10], [0, 1], { ...clamp, easing: ease.expoOut });
    const learn = interpolate(f - lf - 12, [0, 30], [0, 1], { ...clamp, easing: ease.smooth });
    const settle = interpolate(f - lf - 24, [0, 36], [0, 1], { ...clamp, easing: ease.gentle });
    if (f >= lf) {
      const target = before + (peak - before) * 0.75; // what it expects next
      got = before + (peak - before) * jump - (peak - target) * settle;
      expected = before + (target - before) * learn;
    }
  });
  const caption = interpolate(f - likeFrames[0], [0, 10], [0, 1], { ...clamp, easing: ease.expoOut });
  const row = (label: string, v: number, color: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ width: 112, fontFamily: theme.fontBody, fontSize: LABEL, color: theme.body, letterSpacing: theme.tracking(28) }}>{label}</div>
      <div style={{ flex: 1, height: 18, borderRadius: 9, background: theme.panel, boxShadow: hairline, overflow: 'hidden' }}>
        <div style={{ width: `${v * 100}%`, height: '100%', borderRadius: 9, background: color }} />
      </div>
    </div>
  );
  return (
    <div style={{ ...enter, borderRadius: theme.radius.mid, background: theme.canvas, padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <div style={{ fontFamily: theme.fontBody, fontSize: LABEL, color: theme.muted, letterSpacing: theme.tracking(28) }}>In the model</div>
        <div style={{
          fontFamily: theme.fontBody, fontSize: LABEL, color: theme.body, letterSpacing: theme.tracking(28),
          opacity: caption, transform: `translateY(${(1 - caption) * 10}px)`,
        }}>Each like updates it</div>
      </div>
      <div style={{ fontFamily: theme.fontDisplay, fontWeight: 500, fontSize: layout.type.body, color: theme.text, letterSpacing: theme.tracking(30), lineHeight: 1.2 }}>
        Surprise raises interest
      </div>
      {row('Expected', expected, theme.muted)}
      {row('Got', got, theme.accent)}
    </div>
  );
};

/** Card sized to its content: a block opens its row just before it lands. */
const Grow: React.FC<{ at: number; max?: number; children: React.ReactNode }> = ({ at, max = 120, children }) => {
  const f = useCurrentFrame();
  const k = interpolate(f - (at - 6), [0, 12], [0, 1], { ...clamp, easing: ease.smooth });
  if (k <= 0) return null;
  return <div style={{ maxHeight: k * max, overflow: 'hidden', flex: 'none' }}>{children}</div>;
};

/** Third point, built like a kit bullet, with a marker on the share click. */
const ShareBullet: React.FC = () => {
  const style = useEnter(B3, { from: 'left', distance: 30 });
  const size = 28;
  return (
    <div style={{ ...style, display: 'flex', alignItems: 'flex-start', gap: size * 0.6 }}>
      <div style={{ flex: 'none', width: size * 1.6, height: size * 1.6, borderRadius: theme.radius.card, background: theme.card, boxShadow: hairline, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Share2 size={size * 0.9} strokeWidth={1.5} color={theme.accent} />
      </div>
      <div style={{ fontFamily: theme.fontBody, fontSize: size, lineHeight: 1.3, color: theme.body, paddingTop: size * 0.22 }}>
        Share is <Marker delay={SHARE_FRAME}>a fake button</Marker>
      </div>
    </div>
  );
};

export default function Scene({ facecam }: SceneProps) {
  const f = useCurrentFrame();
  const { productRect, panelRect } = layout.split({ side: 'right', ratio: 0.62, facecam });
  const panelCard = panelRect;
  const panelIn = useEnter(PANEL_IN, { from: 'left', distance: 40 });
  const underline = interpolate(f - 34, [0, 18], [0, 1], { ...clamp, easing: ease.expoOut });
  const drift = Math.sin((f / FPS / 8) * Math.PI * 2);

  // Seam ties the panel card's right edge to the product frame's left edge,
  // through the browser bar's left end, short of its three dots.
  const seamY = productRect.y - 19;
  const cardRight = panelCard.x + panelCard.w;

  return (
    <AbsoluteFill>
      <Split facecam={facecam} side="right" ratio={0.62}
        product={(rect) => (
          <div style={{ position: 'absolute', inset: 0 }}>
            <Sequence durationInFrames={A_FRAMES} layout="none">
              <ProductShot capture={rangeA} rect={rect} enter={false} tilt={2.5} focus={focusA} />
            </Sequence>
            <Sequence from={A_FRAMES} layout="none">
              <ProductShot capture={rangeB} rect={rect} enter={false} tilt={2.5} focus={focusB} />
            </Sequence>
          </div>
        )}
        panel={null}
      />

      {/* Front layer: headline, above the product frame. */}
      <div style={{
        position: 'absolute', left: productRect.x, top: layout.headlineY, display: 'flex', columnGap: layout.type.headline * 0.24,
        transform: `translateX(${drift * 4}px)`,
      }}>
        <Reveal text="It learns from" size={layout.type.headline} delay={2} weight={500} align="left" />
        <div style={{ position: 'relative' }}>
          <Reveal text="how long you stay." size={layout.type.headline} delay={11} weight={500} align="left" />
          <div style={{ position: 'absolute', left: 0, bottom: -8, height: 3, borderRadius: 2, background: theme.text, width: `${underline * 100}%` }} />
        </div>
      </div>

      {/* Explainer panel card (white, radius 50, hairline), left of the product, above the facecam. */}
      <div style={{
        ...panelIn, position: 'absolute', left: panelCard.x, top: panelCard.y, width: panelCard.w, maxHeight: panelCard.h, overflow: 'hidden',
        transform: `${panelIn.transform ?? ''} translateY(${drift * 5}px)`,
        borderRadius: theme.radius.card, background: theme.panel, boxShadow: hairline, boxSizing: 'border-box',
        padding: '24px 30px', display: 'flex', flexDirection: 'column', gap: 14,
      }}>
        <Reveal text="How the feed reads you" size={40} delay={PANEL_IN} weight={500} align="left" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Bullets items={[{ icon: Heart, text: 'What you like and skip' }]} delay={B1} size={28} />
          <Grow at={B2}><Bullets items={[{ icon: Timer, text: 'How long you stay (capped at\u00a020\u00a0s)' }]} delay={B2} size={28} /></Grow>
          <Grow at={B3}><ShareBullet /></Grow>
        </div>
        <Grow at={METER_IN} max={240}><div style={{ paddingTop: 6 }}><Meter /></div></Grow>
      </div>

      {/* The explanation is grafted onto the product. */}
      <Stitches from={{ x: cardRight - 30, y: seamY }} to={{ x: productRect.x + 4, y: seamY }} bend={6} delay={SEAM_AT} frames={20} />
    </AbsoluteFill>
  );
}
