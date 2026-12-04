import type { SimResult } from '../core/engine/society';

// Light, flat rendering of one city: x = opinion (camp B to camp A), y = tolerated intensity (1 to 4).
type Display = Pick<SimResult, 'nAgents' | 'firstInjected' | 'opinionByDay' | 'toleranceByDay' | 'cutsByDay'>;

const L = 40, R = 14, T = 14, B = 30;
const CAMP_A = [255, 112, 93];
const CAMP_B = [43, 160, 255];
const MID = [160, 156, 146];

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
function colorFor(o: number, alpha: number): string {
  const t = Math.min(1, Math.abs(o) / 0.8);
  const c = o >= 0 ? CAMP_A : CAMP_B;
  return `rgba(${Math.round(lerp(MID[0], c[0], t))},${Math.round(lerp(MID[1], c[1], t))},${Math.round(lerp(MID[2], c[2], t))},${alpha})`;
}

export function drawCity(canvas: HTMLCanvasElement, sim: Display, day: number): void {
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
  const X = (o: number): number => L + ((o + 1) / 2) * (w - L - R);
  const Y = (t: number): number => h - B - ((t - 1) / 3) * (h - B - T);

  // frame: extreme zones, grid, axes
  ctx.fillStyle = 'rgba(245,241,228,0.9)';
  ctx.fillRect(L, T, X(-0.6) - L, h - B - T);
  ctx.fillRect(X(0.6), T, w - R - X(0.6), h - B - T);
  ctx.strokeStyle = '#e0dbce';
  ctx.lineWidth = 1;
  ctx.font = '400 11px "Inter Variable", Inter, system-ui, sans-serif';
  ctx.fillStyle = '#80827f';
  ctx.textAlign = 'right';
  for (let t = 1; t <= 4; t++) {
    ctx.beginPath(); ctx.moveTo(L, Y(t) + 0.5); ctx.lineTo(w - R, Y(t) + 0.5); ctx.stroke();
    ctx.fillText(String(t), L - 8, Y(t) + 4);
  }
  ctx.beginPath(); ctx.moveTo(X(0) + 0.5, T); ctx.lineTo(X(0) + 0.5, h - B); ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillText('← Camp B', (X(-0.6) + X(0)) / 2, h - 10);
  ctx.fillText('Camp A →', (X(0) + X(0.6)) / 2, h - 10);
  ctx.textAlign = 'center'; ctx.fillText('extreme', (L + X(-0.6)) / 2, h - 10); ctx.fillText('extreme', (X(0.6) + w - R) / 2, h - 10);

  const pos = (i: number): [number, number, number] => {
    const o = lerp(sim.opinionByDay[d0][i], sim.opinionByDay[d1][i], f);
    const t = lerp(sim.toleranceByDay[d0][i], sim.toleranceByDay[d1][i], f);
    return [o, X(o), Y(t)];
  };

  // ties cut that day, fading out
  const cuts = d0 < sim.cutsByDay.length ? sim.cutsByDay[d0] : null;
  if (cuts && f < 0.9) {
    ctx.strokeStyle = `rgba(44,46,42,${(0.9 - f) * 0.3})`;
    ctx.lineWidth = 0.8;
    const n = Math.min(cuts.length / 2, 80);
    ctx.beginPath();
    for (let k = 0; k < n; k++) {
      const [, ax, ay] = pos(cuts[k * 2]);
      const [, bx, by] = pos(cuts[k * 2 + 1]);
      ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
    }
    ctx.stroke();
  }

  // agents: flat dots, no glow
  const nGen = sim.firstInjected >= 0 ? sim.firstInjected : sim.nAgents;
  for (let i = 0; i < nGen; i++) {
    const [o, x, y] = pos(i);
    ctx.fillStyle = colorFor(o, 0.85);
    ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.283); ctx.fill();
  }

  // the user (one injected agent, with trail) or the real participants of a room
  const injected = sim.firstInjected >= 0 ? sim.nAgents - sim.firstInjected : 0;
  if (injected === 1) {
    const u = sim.firstInjected;
    ctx.strokeStyle = '#2c2e2a';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    for (let d = 0; d <= d0; d++) {
      const x = X(sim.opinionByDay[d][u]);
      const y = Y(sim.toleranceByDay[d][u]);
      if (d === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    const [, ux, uy] = pos(u);
    ctx.lineTo(ux, uy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f5e211'; ctx.strokeStyle = '#2c2e2a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(ux, uy, 7.5, 0, 6.283); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2c2e2a';
    ctx.fillStyle = '#000';
    ctx.font = '500 12px "Inter Variable", Inter, system-ui, sans-serif';
    const right = ux > w - 70;
    ctx.textAlign = right ? 'right' : 'left';
    ctx.fillText('You', ux + (right ? -11 : 11), uy - 9);
  } else if (injected > 1) {
    ctx.lineWidth = 1.6;
    for (let i = sim.firstInjected; i < sim.nAgents; i++) {
      const [, x, y] = pos(i);
      ctx.fillStyle = '#f5e211';
      ctx.strokeStyle = '#2c2e2a';
      ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 6.283); ctx.fill(); ctx.stroke();
    }
  }
}
