<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { CITY_LABEL, ensureSimulation, simState } from '../store/simulation';
import { sessionRef } from '../store/session';
import { drawCity } from '../render/cityCanvas';
import { VOICES, type VoiceKind } from '../content/voiceTemplates';
import type { FeedAlgo } from '../core/domain/types';

if (!sessionRef.value || sessionRef.value.history.length === 0) window.location.hash = '#/';
const left = ref<FeedAlgo>('infinite');
const right = ref<FeedAlgo>('remedies');
const day = ref(0);
const playing = ref(false);
const canvasL = ref<HTMLCanvasElement | null>(null);
const canvasR = ref<HTMLCanvasElement | null>(null);
const options: FeedAlgo[] = ['infinite', 'remedies', 'chronological'];
let raf = 0;
let last = 0;

onMounted(() => { ensureSimulation(); window.addEventListener('resize', render); });
onBeforeUnmount(() => { cancelAnimationFrame(raf); window.removeEventListener('resize', render); });

function render(): void {
  const c = simState.cities;
  if (!c) return;
  if (canvasL.value) drawCity(canvasL.value, c[left.value].display, day.value, CITY_LABEL[left.value]);
  if (canvasR.value) drawCity(canvasR.value, c[right.value].display, day.value, CITY_LABEL[right.value]);
}
watch([day, left, right, () => simState.status], async () => { await nextTick(); render(); });

function tick(t: number): void {
  if (!playing.value) return;
  const dt = last ? (t - last) / 1000 : 0;
  last = t;
  day.value = Math.min(30, day.value + dt * 2.5);
  if (day.value >= 30) { playing.value = false; return; }
  raf = requestAnimationFrame(tick);
}
function toggle(): void {
  if (playing.value) { playing.value = false; return; }
  if (day.value >= 30) day.value = 0;
  playing.value = true; last = 0; raf = requestAnimationFrame(tick);
}

function voiceFor(algo: FeedAlgo): string {
  const c = simState.cities?.[algo]?.display;
  if (!c || c.firstInjected < 0) return '';
  const d = Math.max(0, Math.min(30, Math.floor(day.value)));
  const u = c.firstInjected;
  const tol0 = c.toleranceByDay[0][u];
  const op0 = c.opinionByDay[0][u];
  const tol = c.toleranceByDay[d][u];
  const op = c.opinionByDay[d][u];
  let kind: VoiceKind = 'calm';
  const cutNow = d > 0 && c.cutsByDay[d - 1]?.some((v, i) => i % 2 === 0 && v === u);
  if (d === 0) kind = 'curious';
  else if (cutNow) kind = 'cut';
  else if (tol - tol0 > 0.9) kind = 'escalating';
  else if (Math.abs(op) - Math.abs(op0) > 0.25) kind = 'drift';
  else if (algo === 'infinite') kind = d < 4 ? 'curious' : 'hooked';
  else if (algo === 'remedies' && d % 7 === 0) kind = 'pause';
  const list = VOICES[kind];
  return list[Math.floor(d / 3) % list.length];
}
const statsFor = (algo: FeedAlgo) => {
  const c = simState.cities?.[algo]?.display;
  if (!c) return null;
  const d = Math.max(0, Math.min(29, Math.floor(day.value) - 1));
  const s = c.days[Math.max(0, d)];
  return { extremes: Math.round(s.extremeShare * 100), tol: s.meanTolerance.toFixed(1), posts: Math.round(s.postsPerDay), cuts: s.cuts };
};
</script>

<template>
  <div>
    <h1>30 days, <span class="grad">700 people</span> and you</h1>
    <p class="muted">You are the white dot. Horizontal: opinion, from camp B to camp A. Vertical: the intensity each person tolerates. Red lines are ties cut by the Schelling rule.</p>

    <div v-if="simState.status === 'running' || simState.status === 'idle'" class="skeleton"><div class="spin"></div>Simulating 3 societies over 12 seeds...</div>
    <div v-else-if="simState.status === 'error'" class="card">The simulation could not start in this browser.</div>

    <template v-else>
      <div class="controls">
        <button class="btn primary" @click="toggle">{{ playing ? 'Pause' : day >= 30 ? 'Replay' : 'Play' }}</button>
        <input type="range" min="0" max="30" step="0.05" v-model.number="day" aria-label="Day" />
        <b style="min-width: 70px; text-align: right">Day {{ Math.floor(day) }}</b>
      </div>
      <div class="legend" style="margin-bottom: 10px">
        <span><i class="dot" style="background: #4cc9f0"></i>camp B</span>
        <span><i class="dot" style="background: #aaaabe"></i>undecided</span>
        <span><i class="dot" style="background: #ff7a59"></i>camp A</span>
        <span><i class="dot" style="background: #fff"></i>you</span>
      </div>
      <div class="cities">
        <div v-for="side in ['L', 'R']" :key="side" class="city" :data-testid="'city-' + side">
          <select :value="side === 'L' ? left : right" style="position: absolute; right: 8px; top: 8px; z-index: 2" @change="(e) => (side === 'L' ? (left = (e.target as HTMLSelectElement).value as FeedAlgo) : (right = (e.target as HTMLSelectElement).value as FeedAlgo))">
            <option v-for="o in options" :key="o" :value="o">{{ CITY_LABEL[o] }}</option>
          </select>
          <canvas :ref="(el) => (side === 'L' ? (canvasL = el as HTMLCanvasElement) : (canvasR = el as HTMLCanvasElement))"></canvas>
          <div v-if="voiceFor(side === 'L' ? left : right)" class="bubble" :key="voiceFor(side === 'L' ? left : right)">{{ voiceFor(side === 'L' ? left : right) }}</div>
          <div v-if="statsFor(side === 'L' ? left : right)" class="stats">
            <span>extreme <b>{{ statsFor(side === 'L' ? left : right)!.extremes }}%</b></span>
            <span>tolerance <b>{{ statsFor(side === 'L' ? left : right)!.tol }}</b></span>
            <span>posts/day <b>{{ statsFor(side === 'L' ? left : right)!.posts }}</b></span>
            <span>ties cut <b>{{ statsFor(side === 'L' ? left : right)!.cuts }}</b></span>
          </div>
        </div>
      </div>
      <p class="small muted" style="margin-top: 10px">The voice bubbles are default templates, not AI. They only illustrate what the model computed for your dot.</p>
      <div class="row" style="margin-top: 18px">
        <a class="btn primary big" href="#/report" style="text-decoration: none">See the report →</a>
        <a class="btn" href="#/mirror" style="text-decoration: none">← Back to the mirror</a>
      </div>
    </template>
  </div>
</template>
