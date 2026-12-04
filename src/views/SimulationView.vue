<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { CITY_LABEL, ensureSimulation, simState } from '../store/simulation';
import { sessionRef } from '../store/session';
import { drawCity } from '../render/cityCanvas';
import { VOICES, type VoiceKind } from '../content/voiceTemplates';
import type { FeedAlgo } from '../core/domain/types';

if (!sessionRef.value || sessionRef.value.history.length === 0) window.location.hash = '#/';
const sides = ref<[FeedAlgo, FeedAlgo]>(['infinite', 'remedies']);
const options: FeedAlgo[] = ['infinite', 'remedies', 'chronological'];
const day = ref(0);
const focus = ref(0); // phones show one city at a time
const explain = ref(false);
const playing = ref(false);
const canvases = ref<(HTMLCanvasElement | null)[]>([null, null]);
let raf = 0;
let last = 0;

onMounted(() => { ensureSimulation(); window.addEventListener('resize', render); });
onBeforeUnmount(() => { cancelAnimationFrame(raf); window.removeEventListener('resize', render); });

function render(): void {
  const c = simState.cities;
  if (!c) return;
  sides.value.forEach((algo, i) => { const cv = canvases.value[i]; if (cv) drawCity(cv, c[algo].display, day.value); });
}
watch([day, sides, focus, explain, () => simState.status], async () => { await nextTick(); render(); }, { deep: true });
// Play the 30 days as soon as the simulation is ready.
let autoplayed = false;
watch(() => simState.status, (s) => { if (s === 'done' && !autoplayed) { autoplayed = true; day.value = 0; nextTick(toggle); } }, { immediate: true });

function tick(t: number): void {
  if (!playing.value) return;
  day.value = Math.min(30, day.value + (last ? (t - last) / 1000 : 0) * 2.5);
  last = t;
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
  const dTol = c.toleranceByDay[d][u] - c.toleranceByDay[0][u];
  const dOp = Math.abs(c.opinionByDay[d][u]) - Math.abs(c.opinionByDay[0][u]);
  const cut = d > 0 && Array.from(c.cutsByDay[d - 1] ?? []).some((v, i) => i % 2 === 0 && v === u);
  let kind: VoiceKind = 'calm';
  if (d === 0) kind = 'curious';
  else if (cut) kind = 'cut';
  else if (dTol > 0.9) kind = 'escalating';
  else if (dOp > 0.25) kind = 'drift';
  else if (algo === 'infinite') kind = d < 4 ? 'curious' : 'hooked';
  else if (algo === 'remedies' && d % 7 === 0) kind = 'pause';
  const list = VOICES[kind];
  return list[Math.floor(d / 3) % list.length];
}
function statsFor(algo: FeedAlgo): { extremes: number; tol: string; posts: number; cuts: number } | null {
  const c = simState.cities?.[algo]?.display;
  if (!c) return null;
  const s = c.days[Math.max(0, Math.min(29, Math.floor(day.value) - 1))];
  return { extremes: Math.round(s.extremeShare * 100), tol: s.meanTolerance.toFixed(1), posts: Math.round(s.postsPerDay), cuts: s.cuts };
}
</script>

<template>
  <div class="sim-screen">
    <div class="sim-head">
      <div>
        <div class="eyebrow" style="margin-bottom: 6px">Thirty days</div>
        <h2>You, and 700 people, for a month</h2>
      </div>
      <div class="legend">
        <span><i class="dot" style="background: var(--camp-b)"></i>camp B</span>
        <span><i class="dot" style="background: #a09c92"></i>undecided</span>
        <span><i class="dot" style="background: var(--camp-a)"></i>camp A</span>
        <span><i class="dot" style="background: var(--color-sunshine-pop); outline: 2px solid var(--color-ink-black)"></i>you</span>
      </div>
    </div>
    <p class="sim-help">
      Each dot is a person. <b>Left to right:</b> where they stand on divisive topics. <b>Higher up:</b> the more intense posts they have got used to.
      <button class="linkish" data-testid="explain" @click="explain = !explain">{{ explain ? 'Hide' : 'What are camps A and B? Why three feeds?' }}</button>
    </p>
    <div v-if="explain" class="explain-backdrop" @click.self="explain = false"><div class="explain" role="dialog" aria-label="About the simulation">
      <div>
        <b>Camps A and B</b>
        <p>Every divisive post in the app (politics, climate, money, news, dating, love, faith, distrust) takes one of two invented sides, like the Lantern bloc and the Granite bloc. Camp B is the far left of the map, camp A the far right. They are not real parties: the model only asks how far apart people end up, not who is right.</p>
      </div>
      <div>
        <b>Why these three feeds</b>
        <p><b>Infinite feed:</b> what engagement-driven platforms optimise. <b>Feed with remedies:</b> the fixes researchers and the EU Digital Services Act push for (capped intensity, variety, the other side, breaks). <b>Chronological:</b> the classic "latest first" feed, the one real studies have tested. Three is enough to compare the mechanisms; more feeds would blur the comparison.</p>
      </div>
      <button class="btn primary" style="grid-column: 1 / -1; justify-self: end" @click="explain = false">Got it</button>
    </div></div>

    <div v-if="simState.status !== 'done' && simState.status !== 'error'" class="loading"><div class="spin"></div>Simulating 3 societies over 12 random seeds</div>
    <div v-else-if="simState.status === 'error'" class="card">The simulation could not start in this browser.</div>

    <template v-else>
      <div class="controls">
        <button class="btn primary" data-testid="play" @click="toggle">{{ playing ? 'Pause' : day >= 30 ? 'Replay' : 'Play 30 days' }}</button>
        <input type="range" min="0" max="30" step="0.05" v-model.number="day" aria-label="Day" />
        <span class="day">Day {{ Math.floor(day) }}</span>
      </div>
      <div class="city-tabs">
        <button v-for="(algo, i) in sides" :key="i" class="pill-check" :class="{ on: focus === i }" @click="focus = i">{{ CITY_LABEL[algo] }}</button>
      </div>
      <div class="sim-layout">
        <div v-for="(algo, i) in sides" :key="i" class="city" :class="{ focus: focus === i }" :data-testid="'city-' + i">
          <div class="city-head">
            <select :value="algo" :aria-label="`City ${i + 1} feed`" @change="(e) => (sides[i] = (e.target as HTMLSelectElement).value as FeedAlgo)">
              <option v-for="o in options" :key="o" :value="o">{{ CITY_LABEL[o] }}</option>
            </select>
            <span class="tiny muted">{{ algo === 'infinite' ? 'up to 60 posts a day' : 'about 15 posts a day' }}</span>
          </div>
          <canvas :ref="(el) => (canvases[i] = el as HTMLCanvasElement)"></canvas>
          <div class="voice"><span>Your inner voice</span>"{{ voiceFor(algo) }}"</div>
          <div v-if="statsFor(algo)" class="city-stats">
            <div><b>{{ statsFor(algo)!.extremes }}%</b>hardline opinions</div>
            <div><b>{{ statsFor(algo)!.tol }}</b>intensity they are used to, out of 4</div>
            <div><b>{{ statsFor(algo)!.posts }}</b>posts a day</div>
            <div><b>{{ statsFor(algo)!.cuts }}</b>friendships cut today</div>
          </div>
        </div>
      </div>
      <div class="row sim-foot">
        <span class="tiny">The inner voice uses fixed templates, not AI.</span>
        <a class="btn ghost" href="#/mirror">← Mirror</a>
        <span class="spacer"></span>
        <a class="btn primary big" href="#/report" data-testid="to-report">See the results →</a>
      </div>
    </template>
  </div>
</template>
