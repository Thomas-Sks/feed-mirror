// Signature motif: a Frankenstein seam. A thread line draws itself along a
// path, then cross-stitches land one by one along it, each with a tiny pop.
// Flat ink on paper, as in the product's design system (no glow, no gradient).
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { evolvePath, getLength, getPointAtLength, getTangentAtLength } from '@remotion/paths';
import { theme } from '../theme';
import { ease } from '../kit/motion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export interface StitchesProps {
  /** Start and end of the seam, in px of the parent. */
  from: { x: number; y: number };
  to: { x: number; y: number };
  /** Sideways bend of the seam in px (0 = straight). */
  bend?: number;
  /** Frame (scene-relative) where the thread starts drawing. */
  delay?: number;
  /** Frames for the thread; stitches follow over the same span. */
  frames?: number;
  /** Spacing between cross-stitches in px. */
  spacing?: number;
  /** Half-length of each cross-stitch in px. */
  size?: number;
  color?: string;
  width?: number;
}

export const Stitches: React.FC<StitchesProps> = ({
  from, to, bend = 0, delay = 0, frames = 20, spacing = 34, size = 13, color = theme.text, width = 3,
}) => {
  const frame = useCurrentFrame();
  const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
  const dx = to.x - from.x, dy = to.y - from.y;
  const len0 = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len0) * bend, cy = my + (dx / len0) * bend;
  const d = `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`;
  const t = interpolate(frame - delay, [0, frames], [0, 1], { ...clamp, easing: ease.expoOut });
  const { strokeDasharray, strokeDashoffset } = evolvePath(t, d);
  const length = getLength(d);
  const n = Math.max(1, Math.floor(length / spacing));
  return (
    <svg style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }} width="100%" height="100%">
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />
      {Array.from({ length: n }, (_, i) => {
        const at = ((i + 0.5) / n) * length;
        // Each stitch lands just after the thread passes it.
        const land = delay + (at / length) * frames * 0.8 + 3;
        const k = interpolate(frame - land, [0, 8], [0, 1], { ...clamp, easing: ease.expoOut });
        if (k <= 0) return null;
        const p = getPointAtLength(d, at);
        const tg = getTangentAtLength(d, at);
        if (!p || !tg) return null;
        const nx = -tg.y, ny = tg.x; // normal
        const s = size * k;
        // Slight alternating slant, like hand stitches.
        const slant = (i % 2 ? 0.25 : -0.25) * size;
        return (
          <line key={i}
            x1={p.x - nx * s + tg.x * slant * k} y1={p.y - ny * s + tg.y * slant * k}
            x2={p.x + nx * s - tg.x * slant * k} y2={p.y + ny * s - tg.y * slant * k}
            stroke={color} strokeWidth={width} strokeLinecap="round" opacity={k}
          />
        );
      })}
    </svg>
  );
};
