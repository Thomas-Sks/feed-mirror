<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import QRCode from 'qrcode';
import { roomApi, watchRoom, type ResultRow, type RoomState } from '../adapters/roomApi';
import { drawCity } from '../render/cityCanvas';
import { CITY_LABEL } from '../store/simulation';
import SimWorker from '../workers/sim.worker?worker';
import type { CityData } from '../store/simulation';
import type { FeedAlgo } from '../core/domain/types';

const hideMood = ref(false);
const room = ref<{ code: string; token: string } | null>(null);
const state = ref<RoomState | null>(null);
const ips = ref<string[]>([]);
const port = ref(5173);
const base = ref(window.location.origin);
const qr = ref('');
const rows = ref<ResultRow[]>([]);
const cities = ref<Partial<Record<FeedAlgo, CityData>> | null>(null);
const simulating = ref(false);
const day = ref(0);
const playing = ref(false);
const canvasL = ref<HTMLCanvasElement | null>(null);
const canvasR = ref<HTMLCanvasElement | null>(null);
let stop: (() => void) | null = null;
let raf = 0;
let last = 0;

const joinUrl = computed(() => (room.value ? `${base.value.replace(/\/$/, '')}/#/join/${room.value.code}` : ''));
watch(joinUrl, async (u) => { qr.value = u ? await QRCode.toDataURL(u, { margin: 1, width: 360, color: { dark: '#0b0d14', light: '#ffffff' } }) : ''; });

async function create(): Promise<void> {
  const info = await roomApi.info().catch(() => ({ ips: [], port: 5173 }));
  ips.value = info.ips;
  port.value = info.port;
  const h = window.location.hostname;
  if ((h === 'localhost' || h === '127.0.0.1') && info.ips.length) base.value = `http://${info.ips[0]}:${window.location.port || info.port}`;
  const r = await roomApi.create(hideMood.value);
  room.value = { code: r.code, token: r.hostToken };
  stop = watchRoom(r.code, (s) => { state.value = s; });
}
async function startSwipe(): Promise<void> { if (room.value) await roomApi.start(room.value.code, room.value.token); }

async function reveal(): Promise<void> {
  if (!room.value) return;
  await roomApi.reveal(room.value.code, room.value.token);
  const res = await roomApi.results(room.value.code, room.value.token);
  rows.value = res.participants;
  simulating.value = true;
  // Plain copies: Vue reactive proxies cannot be sent to a Web Worker.
  const toSeed = (m: ResultRow['mode']) => rows.value.filter((r) => r.mode === m).map((r) => ({ interest: [...r.seed.interest], tolerance: r.seed.tolerance, opinion: r.seed.opinion }));
  const worker = new SimWorker();
  worker.onmessage = (e: MessageEvent<Record<string, CityData>>) => {
    cities.value = e.data;
    simulating.value = false;
    worker.terminate();
  };
  worker.postMessage({ seeds: Array.from({ length: 12 }, (_, i) => 101 + i * 7), groups: { infinite: toSeed('engagement'), remedies: toSeed('remedies') } });
}

onBeforeUnmount(() => { stop?.(); cancelAnimationFrame(raf); });

const avg = (xs: number[]): number => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
const pct = (x: number): string => `${Math.round(x * 100)}%`;
function half(mode: ResultRow['mode']) {
  const r = rows.value.filter((x) => x.mode === mode);
  const sided = r.filter((x) => x.summary.stancePosts >= 4);
  const locks = r.map((x) => x.summary.lockInPost).filter((x): x is number => x !== null).sort((a, b) => a - b);
  return {
    n: r.length,
    iStart: avg(r.map((x) => x.summary.intensityStart)),
    iEnd: avg(r.map((x) => x.summary.intensityEnd)),
    tunnel: avg(r.map((x) => x.summary.topShareLast10)),
    aligned: sided.length ? avg(sided.map((x) => x.summary.alignedEnd)) : null,
    lock: locks.length ? locks[Math.floor(locks.length / 2)] : null,
    locked: r.length ? locks.length / r.length : 0,
  };
}
const eng = computed(() => half('engagement'));
const rem = computed(() => half('remedies'));

function render(): void {
  const c = cities.value;
  if (!c) return;
  if (canvasL.value && c.infinite) drawCity(canvasL.value, c.infinite.display, day.value, CITY_LABEL.infinite);
  if (canvasR.value && c.remedies) drawCity(canvasR.value, c.remedies.display, day.value, CITY_LABEL.remedies);
}
watch([day, cities], async () => { await nextTick(); render(); });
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
</script>

<template>
  <div>
    <template v-if="!room">
      <h1>Host a <span class="grad">room</span></h1>
      <p class="muted" style="max-width: 640px">Project this screen. Everyone joins on their phone with the QR code. Half of the room gets the engagement feed and the other half gets the feed with remedies, without knowing it. You reveal it at the debrief.</p>
      <div class="card help" style="max-width: 560px; margin: 16px 0">
        <p class="small" style="margin: 0 0 8px">Participants will see: "Some posts deal with low mood and loneliness. You can skip any post. If you're going through a hard time, help is listed at the end."</p>
        <label class="small"><input type="checkbox" v-model="hideMood" /> Turn off the "Mood &amp; mental health" theme for the whole room</label>
      </div>
      <button class="btn primary big" data-testid="create-room" @click="create">Create room</button>
    </template>

    <template v-else-if="state && state.status !== 'results'">
      <div class="grid two" style="align-items: center">
        <div>
          <span class="chip">{{ state.status === 'lobby' ? 'Lobby' : 'Swiping' }}</span>
          <h1 style="margin-top: 12px">Join with your <span class="grad">phone</span></h1>
          <p class="muted">Scan the code, or open the link and enter the room code.</p>
          <div class="big-number" style="letter-spacing: 0.18em" data-testid="room-code">{{ room.code }}</div>
          <p class="small muted" style="word-break: break-all">{{ joinUrl }}</p>
          <div v-if="ips.length > 1 || base.includes('localhost')" class="small">
            <label class="muted">Network address:
              <select v-model="base">
                <option v-for="ip in ips" :key="ip" :value="`http://${ip}:${port}`">{{ ip }}</option>
                <option :value="base">{{ base }}</option>
              </select>
            </label>
          </div>
          <div class="row" style="margin-top: 18px; gap: 24px">
            <div><div class="muted small">in the room</div><div class="big-number" data-testid="count">{{ state.participants }}</div></div>
            <div v-if="state.status === 'swiping'"><div class="muted small">finished</div><div class="big-number" data-testid="done-count">{{ state.submitted }}</div></div>
          </div>
          <div class="row" style="margin-top: 18px">
            <button v-if="state.status === 'lobby'" class="btn primary big" data-testid="start" :disabled="state.participants < 1" @click="startSwipe">Start the swipe</button>
            <button v-else class="btn primary big" data-testid="reveal" :disabled="state.submitted < 1" @click="reveal">Show the simulation</button>
          </div>
        </div>
        <div class="card" style="text-align: center; background: #fff; padding: 14px" v-if="qr && state.status === 'lobby'">
          <img :src="qr" alt="QR code to join the room" style="width: 100%; max-width: 360px; display: block; margin: 0 auto" />
        </div>
        <div v-else-if="state.status === 'swiping'" class="card">
          <h3>Participants are swiping</h3>
          <p class="small muted" style="margin: 0">Each person gets 40 posts picked live by the feed they were given. When most phones show "finished", press "Show the simulation".</p>
        </div>
      </div>
    </template>

    <template v-else-if="state && state.status === 'results'">
      <h1>The <span class="grad">debrief</span></h1>
      <div v-if="simulating || !cities" class="skeleton"><div class="spin"></div>Simulating the room over 30 days...</div>
      <template v-else>
        <div class="callout" data-testid="reveal-banner">
          <b>{{ eng.n }} of you</b> had the engagement feed. <b>{{ rem.n }} of you</b> had the feed with remedies. Nobody was told.
        </div>

        <div class="grid two" style="margin-top: 14px">
          <div class="card" data-testid="half-engagement">
            <h2>Engagement feed ({{ eng.n }})</h2>
            <div class="kpi"><span>Intensity, first 8 → last 8 posts</span><b>{{ eng.iStart.toFixed(1) }} → {{ eng.iEnd.toFixed(1) }}</b></div>
            <div class="kpi"><span>One theme in the last 10 posts</span><b>{{ pct(eng.tunnel) }}</b></div>
            <div class="kpi"><span>Side-taking posts on your side (late)</span><b>{{ eng.aligned === null ? 'n/a' : pct(eng.aligned) }}</b></div>
            <div class="kpi"><span>Feed stopped being neutral at post</span><b>{{ eng.lock ?? 'never' }}</b></div>
          </div>
          <div class="card" data-testid="half-remedies">
            <h2>Feed with remedies ({{ rem.n }})</h2>
            <div class="kpi"><span>Intensity, first 8 → last 8 posts</span><b>{{ rem.iStart.toFixed(1) }} → {{ rem.iEnd.toFixed(1) }}</b></div>
            <div class="kpi"><span>One theme in the last 10 posts</span><b>{{ pct(rem.tunnel) }}</b></div>
            <div class="kpi"><span>Side-taking posts on your side (late)</span><b>{{ rem.aligned === null ? 'n/a' : pct(rem.aligned) }}</b></div>
            <div class="kpi"><span>Feed stopped being neutral at post</span><b>{{ rem.lock ?? 'never' }}</b></div>
          </div>
        </div>
        <p class="small muted">Small groups are noisy: with a handful of people, differences between the halves can come from who happened to be in which half. Read them as an illustration, not a result.</p>

        <h2 style="margin-top: 22px">Your room, 30 days later</h2>
        <p class="small muted">White dots are the real participants. The other 700 are simulated agents. Left: the engagement half. Right: the remedies half.</p>
        <div class="controls">
          <button class="btn primary" @click="toggle">{{ playing ? 'Pause' : day >= 30 ? 'Replay' : 'Play' }}</button>
          <input type="range" min="0" max="30" step="0.05" v-model.number="day" aria-label="Day" />
          <b style="min-width: 70px; text-align: right">Day {{ Math.floor(day) }}</b>
        </div>
        <div class="cities">
          <div class="city"><canvas ref="canvasL"></canvas></div>
          <div class="city"><canvas ref="canvasR"></canvas></div>
        </div>
        <div class="grid two" style="margin-top: 14px" v-if="cities.infinite && cities.remedies">
          <div v-for="a in (['infinite', 'remedies'] as FeedAlgo[])" :key="a" class="card">
            <h3>{{ CITY_LABEL[a] }}</h3>
            <div class="grade" :class="'g-' + cities[a]!.ensemble.grade">{{ cities[a]!.ensemble.grade }}</div>
            <div class="kpi"><span>Extreme opinions</span><b>{{ pct(cities[a]!.ensemble.extremeShare.median) }}</b></div>
            <div class="kpi"><span>Tolerated intensity</span><b>{{ cities[a]!.ensemble.meanTolerance.median.toFixed(1) }}</b></div>
            <div class="kpi"><span>Posts per day</span><b>{{ Math.round(cities[a]!.ensemble.postsPerDay.median) }}</b></div>
          </div>
        </div>
        <p class="small muted" style="margin-top: 10px">These results compare mechanisms under the model's assumptions. They are not predictions. Resources for anyone who needs them: findahelpline.com, 988 (US), 116 123 (UK), 3114 (France).</p>
      </template>
    </template>
    <div v-else class="skeleton"><div class="spin"></div>Connecting...</div>
  </div>
</template>
