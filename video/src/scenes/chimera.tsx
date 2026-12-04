// Chimera: six graft patches of uneven size, tilt and offset land one every 54
// frames (from frame 30), each sewn onto the creature by a Frankenstein seam;
// the sixth lands with the hero overshoot. At frame 330 the patchwork contracts
// (heavy spring) into a hand mirror: the six patches become the oval glass
// (x 733–1563, y 307–735), a sandstone rim and handle grow around it, and the
// six discipline names stay readable until the lightning cut into the reveal.
import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Brain, House, Landmark, ListOrdered, MessagesSquare, Timer, type LucideIcon } from 'lucide-react';
import type { SceneProps } from '../types';
import type { Rect } from '../layout';
import { theme } from '../theme';
import { layout } from '../layout';
import { ease, springs, stagger, Reveal } from '../kit';
import { Stitches } from '../components/Stitches';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const FIRST = 30; // first patch lands
const EVERY = 54; // one patch every 54 frames
const CONTRACT = 330; // patchwork contracts into the mirror
const CONTRACT_FRAMES = 36;

// Final mirror glass, scene px. The reveal scene opens the home screen in this rect.
const GLASS: Rect = { x: 733, y: 307, w: 830, h: 428 };
const RIM = 18;
const HANDLE = { w: 74, h: 112 }; // under the rim, ends above the caption band
const CX = GLASS.x + GLASS.w / 2;
const CY = GLASS.y + GLASS.h / 2;

interface Patch {
  discipline: string;
  graft: string;
  cite?: string;
  icon: LucideIcon;
  /** Spread position (scene px): uneven sizes, offsets and overlaps (12–20 px). */
  r: Rect;
  /** Cell inside the mirror glass (glass px). Matches the reveal's seam layout. */
  m: Rect;
  /** Where the discipline name sits in the mirror cell (fraction of the cell). */
  at: { x: number; y: number };
  from: { x: number; y: number; rot: number }; // entrance offset
  rest: number; // resting tilt (deg), hand-sewn feel
  titleSize: number;
}

// README "The chimera", in landing order.
const PATCHES: Patch[] = [
  { discipline: 'Neuroscience', graft: 'Reward prediction error', cite: 'Schultz, 1997', icon: Brain,
    r: { x: 478, y: 232, w: 466, h: 290 }, m: { x: 0, y: 0, w: 354, h: 205 }, at: { x: 0.6, y: 0.7 },
    from: { x: -120, y: -30, rot: -6 }, rest: -2.2, titleSize: 40 },
  { discipline: 'Sociology', graft: 'Schelling segregation', cite: '1971', icon: House,
    r: { x: 928, y: 196, w: 326, h: 302 }, m: { x: 354, y: 0, w: 222, h: 205 }, at: { x: 0.5, y: 0.7 },
    from: { x: 0, y: -120, rot: 5 }, rest: 1.8, titleSize: 36 },
  { discipline: 'Opinion dynamics', graft: 'Bounded confidence', cite: 'Deffuant et al., 2000', icon: MessagesSquare,
    r: { x: 1238, y: 250, w: 416, h: 268 }, m: { x: 576, y: 0, w: 254, h: 205 }, at: { x: 0.38, y: 0.68 },
    from: { x: 120, y: -20, rot: 6 }, rest: -1.4, titleSize: 38 },
  { discipline: 'Computer science', graft: 'Adaptive recommender', icon: ListOrdered,
    r: { x: 906, y: 484, w: 398, h: 326 }, m: { x: 255, y: 205, w: 259, h: 223 }, at: { x: 0.5, y: 0.32 },
    from: { x: 0, y: 120, rot: -5 }, rest: -2, titleSize: 42 },
  { discipline: 'Experimental psychology', graft: 'Dwell time and a fake share button', icon: Timer,
    r: { x: 540, y: 508, w: 382, h: 300 }, m: { x: 0, y: 205, w: 255, h: 223 }, at: { x: 0.5, y: 0.32 },
    from: { x: -120, y: 40, rot: -5 }, rest: 1.5, titleSize: 34 },
  { discipline: 'Regulation', graft: 'Digital Services Act', icon: Landmark,
    r: { x: 1288, y: 502, w: 450, h: 288 }, m: { x: 514, y: 205, w: 316, h: 223 }, at: { x: 0.42, y: 0.3 },
    from: { x: 140, y: 60, rot: 7 }, rest: 2.6, titleSize: 46 },
];

const landAt = (i: number) => FIRST + i * EVERY;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Patch rect at contraction progress c (0 = spread, 1 = mirror cell), scene px. */
const rectAt = (p: Patch, c: number): Rect => ({
  x: lerp(p.r.x, GLASS.x + p.m.x, c),
  y: lerp(p.r.y, GLASS.y + p.m.y, c),
  w: lerp(p.r.w, p.m.w, c),
  h: lerp(p.r.h, p.m.h, c),
});

type Pt = { x: number; y: number };
const right = (r: Rect) => r.x + r.w;
const bottom = (r: Rect) => r.y + r.h;
/** Seam along the shared vertical edge of two side-by-side patches. */
const vSeam = (l: Rect, r: Rect): [Pt, Pt] => {
  const x = (right(l) + r.x) / 2;
  return [{ x, y: Math.max(l.y, r.y) + 18 }, { x, y: Math.min(bottom(l), bottom(r)) - 18 }];
};
/** Seam along the bottom edge of a patch (sewn to whatever lies under it). */
const hSeam = (t: Rect): [Pt, Pt] => {
  const y = bottom(t) - 8;
  return [{ x: t.x + 20, y }, { x: right(t) - 20, y }];
};

// One seam per graft, completing 20 frames after its patch lands (the six
// `switch` cues). The sixth graft's seam turns a corner (two segments, one thread).
const SEAMS: { at: (r: Rect[]) => [Pt, Pt]; delay: number; frames: number; bend: number }[] = [
  { at: (r) => hSeam(r[0]), delay: landAt(0), frames: 20, bend: 5 },
  { at: (r) => vSeam(r[0], r[1]), delay: landAt(1), frames: 20, bend: -5 },
  { at: (r) => vSeam(r[1], r[2]), delay: landAt(2), frames: 20, bend: 5 },
  { at: (r) => hSeam(r[1]), delay: landAt(3), frames: 20, bend: -4 },
  { at: (r) => vSeam(r[4], r[3]), delay: landAt(4), frames: 20, bend: 5 },
  { at: (r) => hSeam(r[2]), delay: landAt(5), frames: 11, bend: 4 },
  { at: (r) => vSeam(r[3], r[5]), delay: landAt(5) + 9, frames: 11, bend: -5 },
];

const PatchCard: React.FC<{ p: Patch; i: number; c: number; z: number }> = ({ p, i, c, z }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const land = landAt(i);
  const hero = i === PATCHES.length - 1;
  const start = land - 16;
  // Heavy spring for the travel; the sixth graft lands with the one hero overshoot.
  const move = spring({ frame: frame - start, fps, config: springs.heavy });
  const pop = hero ? spring({ frame: frame - (land - 6), fps, config: springs.hero }) : 1;
  const o = interpolate(frame - start, [0, 6], [0, 1], clamp);
  const blur = interpolate(frame - start, [0, 12], [8, 0], { ...clamp, easing: ease.expoOut });
  const travel = hero ? Math.min(1, move * 1.4) : move;
  const dx = (1 - travel) * p.from.x;
  const dy = (1 - travel) * p.from.y;
  const rot = (1 - travel) * p.from.rot + p.rest * (1 - c);
  const scale = (hero ? 0.82 + 0.18 * pop : 0.96 + 0.04 * move) * (1 - c) + c;
  // Spread content leaves as the patch becomes a piece of glass; the name returns, centered.
  const spreadO = interpolate(c, [0, 0.3], [1, 0], clamp);
  const nameO = interpolate(c, [0.2, 0.55], [0, 1], clamp);
  const r = rectAt(p, c);
  const Icon = p.icon;
  if (frame < start) return null;
  return (
    <div style={{
      position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, zIndex: z,
      background: theme.panel, borderRadius: lerp(theme.radius.mid, 0, c),
      opacity: o, filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
      transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${scale})`,
      boxShadow: `0 0 0 ${lerp(2, 0, c)}px ${theme.line}`, overflow: 'hidden',
    }}>
      {spreadO > 0 && (
        <div style={{
          position: 'absolute', left: 0, top: 0, width: p.r.w, height: p.r.h, boxSizing: 'border-box', padding: '40px 46px 46px',
          display: 'flex', flexDirection: 'column', opacity: spreadO,
          filter: spreadO < 1 ? `blur(${(1 - spreadO) * 6}px)` : undefined,
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14 }}>
            <div style={{
              fontFamily: theme.fontBody, fontWeight: 400, fontSize: layout.type.label, lineHeight: 1.15,
              letterSpacing: theme.tracking(layout.type.label), color: theme.muted,
            }}>{p.discipline}</div>
            <div style={{
              flex: 'none', width: 52, height: 52, borderRadius: 26, background: theme.elevated,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon size={26} color={theme.text} strokeWidth={2} />
            </div>
          </div>
          <div style={{
            marginTop: 10, fontFamily: theme.fontDisplay, fontWeight: 500, fontSize: p.titleSize, lineHeight: 1.1,
            letterSpacing: theme.tracking(p.titleSize), color: theme.text,
          }}>{p.graft}</div>
          <div style={{ flex: 1 }} />
          {p.cite && (
            <div style={{
              fontFamily: theme.fontBody, fontWeight: 400, fontSize: layout.type.label,
              letterSpacing: theme.tracking(layout.type.label), color: theme.body,
            }}>{p.cite}</div>
          )}
        </div>
      )}
      {nameO > 0 && (
        <div style={{
          position: 'absolute', left: `${p.at.x * 100}%`, top: `${p.at.y * 100}%`, width: 210,
          transform: `translate(-50%, -50%) scale(${0.94 + 0.06 * nameO})`, opacity: nameO,
          textAlign: 'center', fontFamily: theme.fontDisplay, fontWeight: 500, fontSize: 30, lineHeight: 1.15,
          letterSpacing: theme.tracking(30), color: theme.text,
        }}>{p.discipline}</div>
      )}
    </div>
  );
};

// Tailor's chalk: the sewing pattern of the six pieces, drawn as the scene
// opens, each piece fading as its patch covers it.
const PatternSlot: React.FC<{ p: Patch; i: number }> = ({ p, i }) => {
  const frame = useCurrentFrame();
  const d = stagger(i, 3);
  const inT = interpolate(frame - d, [0, 18], [0, 1], { ...clamp, easing: ease.expoOut });
  const gone = interpolate(frame - landAt(i), [-4, 6], [0, 1], clamp);
  return (
    <div style={{
      position: 'absolute', left: p.r.x, top: p.r.y, width: p.r.w, height: p.r.h,
      borderRadius: theme.radius.mid, border: `2px dashed ${theme.muted}`, boxSizing: 'border-box',
      opacity: 0.45 * Math.min(1, inT * 3) * (1 - gone),
      transform: `rotate(${p.rest}deg) scale(${0.94 + 0.06 * inT})`,
      filter: inT < 1 ? `blur(${(1 - inT) * 8}px)` : undefined,
    }} />
  );
};

// Stacking: later grafts overlap earlier ones; the hero (Regulation) on top.
const Z = [1, 2, 3, 5, 4, 6];

export default function Scene(_: SceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Contraction into the mirror (heavy spring, settled by frame 366).
  const c = spring({ frame: frame - CONTRACT, fps, config: springs.heavy, durationInFrames: CONTRACT_FRAMES });

  // Ambient life: the patchwork drifts gently; it settles exactly on the
  // mirror rect as it contracts. The headline (front layer) drifts twice as far.
  const t = frame / fps;
  const driftX = Math.sin((t / 8) * Math.PI * 2) * 6;
  const driftY = Math.cos((t / 8) * Math.PI * 2) * 4;
  const still = 1 - c;

  const rects = PATCHES.map((p) => rectAt(p, c));

  // Oval clip: encloses the patchwork while spread, closes onto the glass.
  const k = interpolate(c, [0.35, 1], [0, 1], { ...clamp, easing: ease.smooth });
  const rx = lerp(1400, GLASS.w / 2, k);
  const ry = lerp(900, GLASS.h / 2, k);

  // Rim and handle grow around the glass.
  const frameIn = interpolate(c, [0.45, 1], [0, 1], { ...clamp, easing: ease.expoOut });

  // Ink underline under "One model." after it lands.
  const underline = interpolate(frame - (CONTRACT + 26), [0, 18], [0, 1], { ...clamp, easing: ease.expoOut });

  return (
    <AbsoluteFill>
      {/* Mid layer: the patchwork, then the mirror. */}
      <AbsoluteFill style={{ transform: `translate(${driftX * still}px, ${driftY * still}px)` }}>
        {frameIn > 0 && (
          <AbsoluteFill style={{ opacity: frameIn }}>
            <div style={{
              position: 'absolute', left: CX - HANDLE.w / 2, top: GLASS.y + GLASS.h + RIM - 14,
              width: HANDLE.w, height: HANDLE.h * frameIn, borderRadius: theme.radius.small * 2,
              background: theme.elevated,
            }} />
            <div style={{
              position: 'absolute', left: GLASS.x - RIM, top: GLASS.y - RIM,
              width: GLASS.w + RIM * 2, height: GLASS.h + RIM * 2, borderRadius: '50%',
              background: theme.elevated, transform: `scale(${0.96 + 0.04 * frameIn})`,
            }} />
          </AbsoluteFill>
        )}
        {PATCHES.map((p, i) => <PatternSlot key={`slot-${p.graft}`} p={p} i={i} />)}
        <AbsoluteFill style={{ clipPath: `ellipse(${rx}px ${ry}px at ${CX}px ${CY}px)` }}>
          {PATCHES.map((p, i) => <PatchCard key={p.graft} p={p} i={i} c={c} z={Z[i]} />)}
          <AbsoluteFill style={{ zIndex: 10 }}>
            {SEAMS.map((s, i) => {
              const [a, b] = s.at(rects);
              return (
                <Stitches key={i} from={a} to={b} bend={s.bend} delay={s.delay} frames={s.frames}
                  spacing={30} size={lerp(17, 12, c)} color={theme.text} width={3} />
              );
            })}
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Front layer: headline. "One model." arrives when the creature is complete. */}
      <div style={{
        position: 'absolute', left: 500, width: 1300, top: layout.headlineY,
        display: 'flex', justifyContent: 'center', columnGap: layout.type.headline * 0.24,
        transform: `translate(${driftX * 2}px, ${driftY}px)`,
      }}>
        <Reveal text="Six grafts." size={layout.type.headline} delay={2} weight={500} />
        <div style={{ position: 'relative' }}>
          <Reveal text="One model." size={layout.type.headline} delay={CONTRACT + 4} weight={500} accent={['One model']} />
          <div style={{
            position: 'absolute', left: 0, bottom: -10, height: 3, borderRadius: 2, background: theme.text,
            width: `${underline * 100}%`,
          }} />
        </div>
      </div>
    </AbsoluteFill>
  );
}
