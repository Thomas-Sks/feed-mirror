import type { SimResult } from '../core/engine/society';

type Display = Pick<SimResult, 'nAgents' | 'firstInjected' | 'opinionByDay' | 'toleranceByDay' | 'cutsByDay'>;

const PAD = 28;
const TOP = 56; // room for the label and the selector

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

function colorFor(o: number): string {
  // camp B (negative) cyan, centre lavender grey, camp A (positive) coral
  const t = (o + 1) / 2;
  const r = Math.round(lerp(lerp(76, 170, Math.min(1, t * 2)), 255, Math.max(0, t * 2 - 1)));
  const g = Math.round(lerp(lerp(201, 170, Math.min(1, t * 2)), 122, Math.max(0, t * 2 - 1)));
  const b = Math.round(lerp(lerp(240, 190, Math.min(1, t * 2)), 89, Math.max(0, t * 2 - 1)));
  return `rgb(${r},${g},${b})`;
}

/** Draws one city: x = opinion (camp B to camp A), y = tolerated intensity. day is fractional, 0..days. */
export function drawCity(canvas: HTMLCanvasElement, sim: Display, day: number, label: string): void {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const d0 = Math.min(Math.floor(day), sim.opinionByDay.length - 1);
  const d1 = Math.min(d0 + 1, sim.opinionByDay.length - 1);
  const f = day - d0;
  const X = (o: number): number => PAD + ((o + 1) / 2) * (w - 2 * PAD);
  const Y = (t: number): number => h - PAD - ((t - 1) / 3) * (h - PAD - TOP);

  // grid and axes
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let t = 1; t <= 4; t++) {
    ctx.beginPath(); ctx.moveTo(PAD, Y(t)); ctx.lineTo(w - PAD, Y(t)); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(X(0), TOP); ctx.lineTo(X(0), h - PAD); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.fillText('Camp B', PAD, h - 8);
  ctx.textAlign = 'right'; ctx.fillText('Camp A', w - PAD, h - 8);
  ctx.textAlign = 'center'; ctx.fillText('opinion', X(0), h - 8);
  ctx.save(); ctx.translate(11, h / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center';
  ctx.fillText('tolerated intensity', 0, 0); ctx.restore();
  ctx.textAlign = 'left'; ctx.fillText('4', 6, Y(4) + 4); ctx.fillText('1', 6, Y(1) + 4);

  const pos = (i: number): [number, number, number] => {
    const o = lerp(sim.opinionByDay[d0][i], sim.opinionByDay[d1][i], f);
    const t = lerp(sim.toleranceByDay[d0][i], sim.toleranceByDay[d1][i], f);
    return [o, X(o), Y(t)];
  };

  // tie cuts that happened on the day we are entering, fading out
  const cuts = d0 < sim.cutsByDay.length ? sim.cutsByDay[d0] : null;
  if (cuts && f < 0.85) {
    ctx.strokeStyle = `rgba(255,70,90,${(0.85 - f) * 0.5})`;
    ctx.lineWidth = 1;
    const n = Math.min(cuts.length / 2, 90);
    ctx.beginPath();
    for (let k = 0; k < n; k++) {
      const [, ax, ay] = pos(cuts[k * 2]);
      const [, bx, by] = pos(cuts[k * 2 + 1]);
      ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
    }
    ctx.stroke();
  }

  // agents with a glow
  ctx.globalCompositeOperation = 'lighter';
  const nGen = sim.firstInjected >= 0 ? sim.firstInjected : sim.nAgents;
  for (let i = 0; i < nGen; i++) {
    const [o, x, y] = pos(i);
    ctx.fillStyle = colorFor(o);
    ctx.globalAlpha = Math.abs(o) > 0.6 ? 0.28 : 0.1;
    ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.283); ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.283); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;

  // injected agents: the user (with a trail) or the real participants of a room (white dots)
  const injectedCount = sim.firstInjected >= 0 ? sim.nAgents - sim.firstInjected : 0;
  if (injectedCount === 1) {
    const u = sim.firstInjected;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let d = 0; d <= d0; d++) {
      const x = X(sim.opinionByDay[d][u]);
      const y = Y(sim.toleranceByDay[d][u]);
      if (d === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    const [, ux, uy] = pos(u);
    ctx.lineTo(ux, uy);
    ctx.stroke();
    const g = ctx.createRadialGradient(ux, uy, 0, ux, uy, 16);
    g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ux, uy, 16, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ux, uy, 4.5, 0, 6.283); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = ux > w - 60 ? 'right' : 'left';
    ctx.fillText('you', ux + (ux > w - 60 ? -10 : 10), uy - 8);
  } else if (injectedCount > 1) {
    for (let i = sim.firstInjected; i < sim.nAgents; i++) {
      const [, x, y] = pos(i);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 11);
      g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 11, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 6.283); ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(label, PAD, 16);
}
