// Close: the stitched mirror returns small, the wordmark lands with the hero
// overshoot, the two promises, the grass "Try it" pill, and the last seam closes.
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { ArrowRight } from 'lucide-react';
import type { SceneProps } from '../types';
import { theme } from '../theme';
import { layout } from '../layout';
import { ease, springs, useEnter, useSpring } from '../kit';
import { Stitches } from '../components/Stitches';

/** Placeholder: replace with the real address before the final render. */
export const SITE_URL = 'feed-mirror.example';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const CX = layout.width / 2;
const WORD = { size: layout.type.hero, top: 250 };
const MIRROR = { w: 190, h: 236, rim: 14 };
const LOCKUP_W = 904; // mirror + gap + wordmark
const LEFT = CX - LOCKUP_W / 2;
const SEAM_Y = 470;

const T = { mirror: 0, word: 14, line1: 40, line2: 96, pill: 146, ring: 164, seam: 190 };

/** Small hand mirror made of stitched patches, with the yellow "you" dot. */
const Mirror: React.FC = () => {
  const frame = useCurrentFrame();
  const glassW = MIRROR.w - MIRROR.rim * 2, glassH = MIRROR.h - MIRROR.rim * 2;
  const dot = useSpring(T.word + 10, springs.precise);
  const float = Math.sin((frame / 30) * Math.PI * 2 / 4) * 4;
  return (
    <div style={{ position: 'relative', width: MIRROR.w, height: MIRROR.h + 70, transform: `translateY(${float}px)` }}>
      {/* Handle */}
      <div style={{ position: 'absolute', left: MIRROR.w / 2 - 20, top: MIRROR.h - 10, width: 40, height: 80, borderRadius: theme.radius.small * 2, background: theme.elevated }} />
      {/* Rim */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: MIRROR.w, height: MIRROR.h, borderRadius: MIRROR.w / 2, background: theme.elevated }} />
      {/* Glass: white patchwork, its seams already sewn. */}
      <div style={{
        position: 'absolute', left: MIRROR.rim, top: MIRROR.rim, width: glassW, height: glassH, borderRadius: glassW / 2,
        background: theme.panel, overflow: 'hidden',
      }}>
        <Stitches from={{ x: -10, y: glassH * 0.38 }} to={{ x: glassW + 10, y: glassH * 0.3 }} bend={-10} delay={-60} spacing={30} size={9} />
        <Stitches from={{ x: glassW * 0.58, y: glassH * 0.34 }} to={{ x: glassW * 0.44, y: glassH + 10 }} bend={12} delay={-60} spacing={30} size={9} />
        <div style={{
          position: 'absolute', left: glassW * 0.2, top: glassH * 0.56, width: 30, height: 30, borderRadius: 15,
          background: theme.sunshine, boxShadow: `inset 0 0 0 3px ${theme.text}`, transform: `scale(${dot})`,
        }} />
      </div>
    </div>
  );
};

const LineIn: React.FC<{ text: string; delay: number }> = ({ text, delay }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame - delay, [0, 16], [0, 1], { ...clamp, easing: ease.expoOut });
  const o = interpolate(frame - delay, [0, 6], [0, 1], clamp);
  return (
    <span style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: 8, marginBottom: -8 }}>
      <span style={{ display: 'inline-block', transform: `translateY(${(1 - t) * 105}%)`, opacity: o, filter: `blur(${(1 - t) * 8}px)` }}>{text}</span>
    </span>
  );
};

export default function Scene(_: SceneProps) {
  const frame = useCurrentFrame();

  const mirror = useSpring(T.mirror, springs.heavy);
  const word = useSpring(T.word, springs.hero);
  const wordO = interpolate(frame - T.word, [0, 6], [0, 1], clamp);
  const wordBlur = interpolate(frame - T.word, [0, 12], [8, 0], clamp);
  const pill = useEnter(T.pill, { from: 'scale', frames: 18 });
  const ring = interpolate(frame - T.ring, [0, 26], [0, 1], { ...clamp, easing: ease.expoOut });
  const press = interpolate(frame - T.ring, [-4, 0, 8], [1, 0.97, 1], clamp);

  // Gentle push over the whole scene; still for the last 15 frames.
  const push = interpolate(frame, [0, 237], [1, 1.025], { ...clamp, easing: ease.gentle });

  const lineStyle: React.CSSProperties = {
    fontFamily: theme.fontDisplay, fontWeight: 400, fontSize: layout.type.title, letterSpacing: theme.tracking(layout.type.title),
    color: theme.body, lineHeight: 1.2,
  };

  return (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: `${CX}px 460px` }}>
      {/* Lockup: mirror + wordmark */}
      <div style={{ position: 'absolute', left: LEFT, top: 140, display: 'flex', alignItems: 'flex-start', gap: 48 }}>
        <div style={{
          opacity: interpolate(mirror, [0, 0.4], [0, 1], clamp),
          transform: `scale(${0.4 + 0.6 * mirror}) rotate(${(1 - mirror) * -14}deg)`, transformOrigin: '50% 40%',
          filter: `blur(${(1 - mirror) * 8}px)`,
        }}>
          <Mirror />
        </div>
        <div style={{
          marginTop: 56, fontFamily: theme.fontDisplay, fontWeight: theme.maxWeight, fontSize: WORD.size, lineHeight: 1,
          letterSpacing: theme.tracking(WORD.size), color: theme.text, whiteSpace: 'nowrap',
          opacity: wordO, transform: `translateY(${(1 - word) * 60}px) scale(${0.8 + 0.2 * word})`, transformOrigin: 'left bottom',
          filter: `blur(${wordBlur}px)`,
        }}>Feed Mirror</div>
      </div>

      {/* The last seam closes under the lockup. */}
      <Stitches from={{ x: LEFT + 20, y: SEAM_Y }} to={{ x: LEFT + LOCKUP_W - 20, y: SEAM_Y }} bend={-14} delay={T.seam} frames={20} />

      {/* The two promises */}
      <div style={{ position: 'absolute', left: 0, width: layout.width, top: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, ...lineStyle }}>
        <LineIn text="Forty posts to see your feed." delay={T.line1} />
        <LineIn text="Thirty days to see what it does." delay={T.line2} />
      </div>

      {/* Grass pill with a single click ring */}
      <div style={{ position: 'absolute', left: 0, width: layout.width, top: 700, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', ...pill }}>
          <div style={{
            position: 'absolute', inset: -ring * 26, borderRadius: theme.radius.control, border: `3px solid ${theme.grass}`,
            opacity: ring > 0 ? 1 - ring : 0,
          }} />
          <div style={{
            display: 'flex', alignItems: 'center', gap: 16, padding: '22px 44px', borderRadius: theme.radius.control, background: theme.ctaBg,
            color: theme.ctaText, fontFamily: theme.fontBody, fontWeight: 500, fontSize: 38, letterSpacing: theme.tracking(38),
            transform: `scale(${press})`,
          }}>
            Try it: {SITE_URL}
            <ArrowRight size={38} strokeWidth={2} color={theme.ctaText} />
          </div>
        </div>
      </div>
    </div>
  );
}
