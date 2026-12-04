// Hook: an endless column of invented posts scrolls up, slows to a stop on an
// empty "algorithm" box, and the coral leaves the headline to land as a "?".
import React from 'react';
import { interpolate, interpolateColors, useCurrentFrame } from 'remotion';
import type { SceneProps } from '../types';
import { theme } from '../theme';
import { layout } from '../layout';
import { Chip, ease, springs, stagger, useEnter, useSpring } from '../kit';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Invented posts, level 1-2 only, copied from src/content/ in the product repo.
type Post = { name: string; handle: string; text: string };
const ABOVE: Post[] = [
  { name: 'Wes', handle: 'wes_overthinks_it', text: 'me: i will go to bed early tonight. me at 2am: let me learn everything about how bridges are built' },
  { name: 'Halldor', handle: 'halldor_cooler_flat', text: 'shade 2 south-facing windows with a light curtain in summer and my flat is 3 degrees cooler without the fan' },
  { name: 'Ottilie', handle: 'ottilie_types_slowly', text: 'my grandma signs every text "love, grandma" like i might think it is a different grandma. 10/10 security protocol' },
  { name: 'Tern Bay Watch', handle: 'ternbay_watch', text: 'Tern Bay council recap: the harbor parking fee stays at 2 an hour until june, then moves to a tiered system' },
  { name: 'Pilar', handle: 'pilar_waves_back', text: 'POV: you wave back at someone who was waving at the person behind you and now you live in a different city, mentally' },
  { name: 'Ruben', handle: 'ruben_and_the_tabby', text: 'my neighbor\'s cat has started waiting at my door at exactly 6:40 every evening like a tiny landlord' },
  { name: 'Femi', handle: 'femi_profile_doctor', text: 'dating profile tip: swap "i love travel" for one specific thing, like "i will judge any city by its bakeries"' },
];
const BELOW: Post[] = [
  { name: 'Leif', handle: 'leif_and_biscuit', text: 'took my old dog to the beach for the first time in 2 years. he just lay in the wet sand with his eyes closed' },
  { name: 'Wendell', handle: 'wendell_window_open', text: 'opened the window for 5 minutes this morning and just listened. traffic, a bird, someone laughing downstairs' },
  { name: 'Nadine', handle: 'nadine_one_loop', text: 'batch your errands into one loop, keep your tires at the right pressure, avoid idling' },
];
const AVATAR = [theme.elevated, theme.grassSoft];

// Geometry (px, scene coordinates).
const COL = { x: 1060, w: 660 };
const BOX = { h: 230, restY: 300 }; // box top at rest
const GAP = 24;
const STOP_AT = 120; // 4 s: the scroll starts to slow
const SLOW = 30;
const V = 140 / 30; // 140 px/s
const STOP_DIST = 22; // expo-out tail matching the scroll speed
const TRAVEL = STOP_AT * V + STOP_DIST;
const Q_AT = 146; // "?" lands
const CHIPS_AT = 168;

const HEAD = { x: 140, size: 92, w: 860 };

const PostCard: React.FC<{ post: Post; i: number }> = ({ post, i }) => (
  <div style={{
    background: theme.panel, borderRadius: theme.radius.mid, padding: '30px 36px', boxShadow: `inset 0 0 0 1px ${theme.line}`,
    display: 'flex', flexDirection: 'column', gap: 16,
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <div style={{
        width: 56, height: 56, borderRadius: 16, background: AVATAR[i % 2], display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: theme.fontBody, fontWeight: 500, fontSize: 28, color: theme.body,
      }}>{post.name[0]}</div>
      <div style={{ fontFamily: theme.fontBody, fontSize: 28, lineHeight: 1.15, whiteSpace: 'nowrap' }}>
        <span style={{ color: theme.text, fontWeight: 500 }}>{post.name}</span>
        <span style={{ color: theme.muted, marginLeft: 12 }}>@{post.handle}</span>
      </div>
    </div>
    <div style={{
      fontFamily: theme.fontBody, fontSize: 28, lineHeight: 1.36, color: theme.body, letterSpacing: theme.tracking(28),
      display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
    }}>{post.text}</div>
  </div>
);

export default function Scene(_: SceneProps) {
  const frame = useCurrentFrame();

  // Scroll: constant 140 px/s, then an expo-out stop over 30 frames.
  const scroll = frame < STOP_AT
    ? frame * V
    : STOP_AT * V + STOP_DIST * interpolate(frame - STOP_AT, [0, SLOW], [0, 1], { ...clamp, easing: ease.expoOut });
  const boxTop = BOX.restY + (TRAVEL - scroll);

  // Focus pull once stopped: the feed recedes, the box stays sharp.
  const recede = interpolate(frame, [Q_AT, Q_AT + 18], [0, 1], { ...clamp, easing: ease.expoOut });
  const column = useEnter(0, { from: 'scale', frames: 18 });

  // The "?" drops in; the box answers with a small thump.
  const q = useSpring(Q_AT, springs.precise);
  const thump = interpolate(frame - Q_AT, [0, 4, 14], [0, 1, 0], clamp);

  // Coral leaves the headline as the "?" lands (one coral emphasis per frame).
  const coralOut = interpolate(frame, [Q_AT - 8, Q_AT + 4], [0, 1], clamp);
  const accentColor = interpolateColors(coralOut, [0, 1], [theme.accent, theme.text]);

  // Slow push-in after the stop; still for the last 15 frames.
  const push = interpolate(frame, [Q_AT, 255], [1, 1.03], { ...clamp, easing: ease.gentle });
  const drift = interpolate(frame, [0, 255], [0, -10], { ...clamp, easing: ease.gentle });

  const underline = interpolate(frame, [204, 222], [0, 1], { ...clamp, easing: ease.expoOut });

  const mask = 'linear-gradient(to bottom, transparent 0px, black 130px, black 740px, transparent 900px)';

  return (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '1100px 420px' }}>
      {/* Mid layer: the endless feed column, faded out before the caption band. */}
      <div style={{ position: 'absolute', left: COL.x, top: 0, width: COL.w, height: layout.height, ...column, maskImage: mask, WebkitMaskImage: mask }}>
        <div style={{
          position: 'absolute', left: 0, width: COL.w, bottom: layout.height - boxTop + GAP,
          display: 'flex', flexDirection: 'column', gap: GAP,
          opacity: 1 - 0.7 * recede, filter: `blur(${3 * recede}px)`,
        }}>
          {ABOVE.map((p, i) => <PostCard key={p.handle} post={p} i={i} />)}
        </div>

        {/* The empty algorithm box. */}
        <div style={{
          position: 'absolute', left: 0, top: boxTop, width: COL.w, height: BOX.h, borderRadius: theme.radius.mid, boxSizing: 'border-box',
          border: `3px dashed ${theme.text}`, background: theme.canvas, transform: `scale(${1 + 0.025 * thump})`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{ position: 'absolute', left: 34, top: 24, fontFamily: theme.fontBody, fontSize: 28, color: theme.muted, letterSpacing: theme.tracking(28) }}>
            TikTok's algorithm
          </div>
          <div style={{
            fontFamily: theme.fontDisplay, fontWeight: theme.maxWeight, fontSize: 170, lineHeight: 1, color: theme.accent, marginTop: 24,
            opacity: interpolate(q, [0, 0.3], [0, 1], clamp),
            transform: `translateY(${(1 - q) * -90}px) scale(${1.5 - 0.5 * q})`, filter: `blur(${(1 - q) * 6}px)`,
          }}>?</div>
        </div>

        <div style={{
          position: 'absolute', left: 0, width: COL.w, top: boxTop + BOX.h + GAP,
          display: 'flex', flexDirection: 'column', gap: GAP,
          opacity: 1 - 0.85 * recede, filter: `blur(${3 * recede}px)`,
        }}>
          {BELOW.map((p, i) => <PostCard key={p.handle} post={p} i={i + 1} />)}
        </div>
      </div>

      {/* Front layer: three public sources, stacked under the box. */}
      <div style={{ position: 'absolute', left: COL.x + 34, top: BOX.restY + BOX.h + 34, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14 }}>
        {['open-sourced ranker, 2023', 'WSJ investigation, 2021', 'EU Digital Services Act, 2026'].map((t, i) => (
          <Chip key={t} text={t} size={30} delay={CHIPS_AT + stagger(i, 9)} />
        ))}
      </div>

      {/* Front layer: the headline, two lines rising from a mask. */}
      <div style={{ position: 'absolute', left: HEAD.x, top: 300, width: HEAD.w, transform: `translateY(${drift}px)` }}>
        <Line words={['Nobody', 'knows']} delay={4} />
        <Line words={['the', 'real', 'algorithm.']} delay={22} accent={[1, 2]} accentColor={accentColor} underline={underline} />
      </div>
    </div>
  );
}

const Line: React.FC<{ words: string[]; delay: number; accent?: number[]; accentColor?: string; underline?: number }> = ({ words, delay, accent = [], accentColor, underline = 0 }) => {
  const frame = useCurrentFrame();
  const size = HEAD.size;
  return (
    <div style={{
      display: 'flex', columnGap: size * 0.24, fontFamily: theme.fontDisplay, fontWeight: theme.maxWeight, fontSize: size,
      lineHeight: 1.08, letterSpacing: theme.tracking(size), color: theme.text,
    }}>
      {words.map((w, i) => {
        const d = delay + stagger(i, 4);
        const t = interpolate(frame - d, [0, 16], [0, 1], { ...clamp, easing: ease.expoOut });
        const o = interpolate(frame - d, [0, 6], [0, 1], clamp);
        const isAccent = accent.includes(i);
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.16, marginBottom: -size * 0.16 }}>
            <span style={{
              display: 'inline-block', transform: `translateY(${(1 - t) * 105}%)`, opacity: o, filter: `blur(${(1 - t) * 8}px)`,
              color: isAccent ? accentColor : undefined,
            }}>{w}</span>
            {/* Ink underline drawn under the accented phrase after the "?" lands. */}
            {isAccent && (
              <span style={{ position: 'absolute', left: 0, bottom: size * 0.04, height: 3, width: `${underline * 100}%`, background: theme.text, borderRadius: 2 }} />
            )}
          </span>
        );
      })}
    </div>
  );
};
