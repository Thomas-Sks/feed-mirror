// Group: a room runs a blind A/B test on itself. Host screen (browser frame)
// with the phone of one participant beside it, both live from Take B, cut into
// four synced stretches: lobby (count 1 -> 6), fast swiping, reveal banner,
// intensity bars. Phone clock = host clock + 0.025 s.
import React from 'react';
import { Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { BarChart3, QrCode, Shuffle, type LucideIcon } from 'lucide-react';
import type { Capture, CaptureRange, SceneProps } from '../types';
import { theme } from '../theme';
import { layout } from '../layout';
import { Chip, ProductShot, ease, springs, useSpring, type Focus } from '../kit';
import { cameraAt, cameraTransform, zoomRegions } from '../lib/camera';
import { Stitches } from '../components/Stitches';
import hostData from '../../public/capture/host.events.json';
import phoneData from '../../public/capture/phone.events.json';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const host = hostData as unknown as Capture;
// Phone: touch device, so no mouse cursor. Marks only, plus one move parked off-screen
// (ProductShot always draws a pointer; this one lands outside the clipped screen).
const phoneRaw = phoneData as unknown as Capture;
const phone: Capture = { ...phoneRaw, events: [{ t: 0, type: 'move', x: 3, y: 3 }, ...phoneRaw.events.filter((e) => e.type === 'mark')] };
const PHONE_OFFSET = 0.025; // phone time = host time + 0.025 s

// Four stretches of host time; the phone plays the same moments.
// The 49.6-53.4 results loader is cut (banner starts at 53.4).
const SEGMENTS = [
  { id: 'lobby', from: 6.6, to: 11.4, rate: 1 }, // QR + code, count 1 -> 6 while the phone sits in the room
  { id: 'swipe', from: 27.0, to: 32.2, rate: 2 }, // fast swiping on the phone, host counting finished phones
  { id: 'reveal', from: 53.4, to: 57.3, rate: 1 }, // reveal banner; phone shows "You had the feed with remedies."
  { id: 'bars', from: 58.5, to: 62.6, rate: 1 }, // intensity bars of the two halves
] as const;

const FPS = 30;
const lengths = SEGMENTS.map((s) => Math.round(((s.to - s.from) / s.rate) * FPS)); // 144, 78, 117, 123 = 462
const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));

const range = (data: Capture, from: number, to: number, rate: number): CaptureRange => ({ dir: 'capture', data, from, to, rate });

// Geometry (scene px). Host right of the facecam column; phone overlaps its right edge by 40 px.
const HOST = { x: 470, y: 158, w: 1000, h: 562.5 }; // content area (38 px bar above)
const BEZEL = 14;
const PHONE_SCREEN_H = 772;
const PHONE_SCREEN_W = Math.round((PHONE_SCREEN_H * phone.width) / phone.height); // 357
const PHONE = { x: HOST.x + HOST.w - 40, y: 124, w: PHONE_SCREEN_W + BEZEL * 2, h: PHONE_SCREEN_H + BEZEL * 2 };
const CHIPS_Y = HOST.y + HOST.h + 44;

// Scripted zooms (host capture seconds). On-screen magnification = scale x 1000 / 1440.
const FOCUS: Record<string, Focus[]> = {
  lobby: [{ atS: 7.3, durationS: 3.7, x: 0.36, y: 0.56, scale: 1.3 }], // slow push on the code and the live count
  reveal: [{ atS: 54.2, durationS: 2.2, x: 0.47, y: 0.25, scale: 1.6 }], // banner text ~37 px on screen
  bars: [{ atS: 59.4, durationS: 1.6, x: 0.52, y: 0.42, scale: 1.45 }], // keeps the 2.8 / 1.5 values clear of the phone
};

// "Nobody was told." on the banner's second line (normalized page coords).
const NOBODY = { x0: 0.416, x1: 0.6, y: 0.3 };

// Phone bands cut out of the take (normalized screen y), measured on frames of phone.mp4:
// the lobby notice (0.36-0.52) and the debrief's support box (0.383-0.729) never show.
// The band is removed and the part below slides up, so the screen reads as a shorter page.
const PHONE_CUT: Partial<Record<(typeof SEGMENTS)[number]['id'], { from: number; to: number }>> = {
  lobby: { from: 0.345, to: 0.535 },
  reveal: { from: 0.368, to: 0.745 },
  bars: { from: 0.368, to: 0.745 },
};

const CHIPS: { icon: LucideIcon; text: string; seg: number[] }[] = [
  { icon: QrCode, text: 'Scan the QR to join', seg: [0] },
  { icon: Shuffle, text: 'Half engagement, half remedies', seg: [1, 2] },
  { icon: BarChart3, text: 'Debrief: the two real halves', seg: [3] },
];

export default function Scene(_: SceneProps) {
  const frame = useCurrentFrame();
  const seg = Math.max(0, starts.filter((s) => frame >= s).length - 1);

  // Hero: the phone slides in beside the host screen while the count ticks.
  const ph = useSpring(10, springs.heavy, 40);
  const phoneX = (1 - ph) * 520;

  return (
    <>
      {/* Host screen: four synced stretches, hard cuts inside the frame. */}
      {SEGMENTS.map((s, i) => (
        <Sequence key={s.id} from={starts[i]} durationInFrames={lengths[i]} layout="none">
          <ProductShot
            capture={range(host, s.from, s.to, s.rate)}
            rect={HOST}
            tilt={2}
            enter={i === 0}
            focus={FOCUS[s.id]}
            callouts={s.id === 'lobby' ? [{ atS: 7.1, durationS: 2.6, text: 'Scan to join', target: { x: 0.556, y: 0.74 }, side: 'left' }] : []}
            spotlights={s.id === 'bars' ? [{ atS: 59.5, durationS: 1.5, rect: { x: 0.195, y: 0.37, w: 0.61, h: 0.172 } }] : []}
          />
          {s.id === 'reveal' && <InkUnderline seg={s} />}
        </Sequence>
      ))}

      {/* Phone of participant 0, same moments (+0.025 s). */}
      <div style={{
        position: 'absolute', left: PHONE.x, top: PHONE.y, width: PHONE.w, height: PHONE.h,
        transform: `translateX(${phoneX}px) rotate(${(1 - ph) * 4}deg)`,
        opacity: interpolate(ph, [0, 0.3], [0, 1], clamp), filter: `blur(${(1 - Math.min(1, ph * 1.6)) * 8}px)`,
        borderRadius: theme.radius.card, background: theme.text,
      }}>
        <div style={{ position: 'absolute', left: BEZEL, top: BEZEL, width: PHONE_SCREEN_W, height: PHONE_SCREEN_H, borderRadius: theme.radius.card - BEZEL, overflow: 'hidden', background: theme.canvas }}>
          {SEGMENTS.map((s, i) => (
            <Sequence key={s.id} from={starts[i]} durationInFrames={lengths[i]} layout="none">
              <PhoneTake seg={s} />
            </Sequence>
          ))}
        </div>
      </div>

      {/* Seam: the phone is stitched onto the host frame as it lands. */}
      <Stitches from={{ x: PHONE.x - 6, y: 330 }} to={{ x: PHONE.x - 6, y: 560 }} delay={48} frames={20} />

      {/* Three chips under the composite, each lit while its moment plays. */}
      <div style={{ position: 'absolute', left: HOST.x, top: CHIPS_Y, width: PHONE.x - HOST.x - 20, display: 'flex', flexWrap: 'wrap', columnGap: 18, rowGap: 22 }}>
        {CHIPS.map((c, i) => (
          <LitChip key={c.text} {...c} delay={18 + Math.round(Math.pow(i, 0.8) * 4)} active={c.seg.includes(seg)} litAt={starts[c.seg[0]]} />
        ))}
      </div>
    </>
  );
}

/** Phone take for one stretch, with its sensitive band (PHONE_CUT) removed: two clipped slices. */
const PhoneTake: React.FC<{ seg: (typeof SEGMENTS)[number] }> = ({ seg }) => {
  const shot = (
    <ProductShot
      capture={range(phone, seg.from + PHONE_OFFSET, seg.to + PHONE_OFFSET, seg.rate)}
      rect={{ x: 0, y: 0, w: PHONE_SCREEN_W, h: PHONE_SCREEN_H }}
      frame={false} tilt={0} enter={false} zoom={false} radius={0}
    />
  );
  const cut = PHONE_CUT[seg.id];
  if (!cut) return shot;
  const top = Math.round(cut.from * PHONE_SCREEN_H);
  const skip = Math.round(cut.to * PHONE_SCREEN_H);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE_SCREEN_W, height: top, overflow: 'hidden' }}>{shot}</div>
      <div style={{ position: 'absolute', left: 0, top, width: PHONE_SCREEN_W, height: PHONE_SCREEN_H - skip, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: -skip, width: PHONE_SCREEN_W, height: PHONE_SCREEN_H }}>{shot}</div>
      </div>
    </>
  );
};

const LitChip: React.FC<{ icon: LucideIcon; text: string; delay: number; active: boolean; litAt: number }> = ({ icon, text, delay, active, litAt }) => {
  const frame = useCurrentFrame();
  const line = interpolate(frame - Math.max(litAt, delay + 8), [0, 18], [0, 1], { ...clamp, easing: ease.expoOut });
  return (
    <div style={{ position: 'relative', opacity: active ? 1 : 0.45 }}>
      <Chip icon={icon} text={text} delay={delay} size={layout.type.label} />
      {active && <div style={{ position: 'absolute', left: 24, right: 24, bottom: -12, height: 3, borderRadius: 2, background: theme.text, transform: `scaleX(${line})`, transformOrigin: 'left' }} />}
    </div>
  );
};

/** Ink underline under "Nobody was told." on the banner, following the same camera as ProductShot. */
const InkUnderline: React.FC<{ seg: (typeof SEGMENTS)[number] }> = ({ seg }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = seg.from + (f / fps) * seg.rate;
  const regions = zoomRegions(host.events, { from: seg.from, to: seg.to }, undefined, FOCUS.reveal);
  const cam = cameraAt(t, regions);
  const base = Math.min(HOST.w / host.width, HOST.h / host.height);
  const cw = host.width * base;
  const ch = host.height * base;
  const tr = cameraTransform({ vw: HOST.w, vh: HOST.h, cw, ch, scale: cam.scale, focus: cam.focus });
  const m = /translate\(([-\d.e]+)px, ([-\d.e]+)px\)/.exec(tr.transform);
  if (!m) return null;
  const at = (px: number, py: number) => ({ x: HOST.x + Number(m[1]) + px * cw * cam.scale, y: HOST.y + Number(m[2]) + py * ch * cam.scale });
  const a = at(NOBODY.x0, NOBODY.y);
  const b = at(NOBODY.x1, NOBODY.y);
  const { atS, durationS } = FOCUS.reveal[0];
  const k = interpolate(t, [atS + 0.3, atS + 0.9], [0, 1], { ...clamp, easing: ease.expoOut });
  const out = interpolate(t, [atS + durationS - 0.2, atS + durationS + 0.1], [1, 0], clamp);
  if (k <= 0 || out <= 0) return null;
  return <div style={{ position: 'absolute', left: a.x, top: a.y, width: (b.x - a.x) * k, height: 3, borderRadius: 2, background: theme.text, opacity: out }} />;
};
