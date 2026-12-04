<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import QRCode from 'qrcode';
import StoryDeck from '../components/StoryDeck.vue';
import MetricCompare from '../components/MetricCompare.vue';
import { roomApi, watchRoom, type ResultRow, type RoomState } from '../adapters/roomApi';
import { drawCity } from '../render/cityCanvas';
import { CITY_LABEL, type CityData } from '../store/simulation';
import SimWorker from '../workers/sim.worker?worker';
import type { FeedAlgo } from '../core/domain/types';

const hideMood = ref(false);
const room = ref<{ code: string; token: string } | null>(null);
const state = ref<RoomState | null>(null);
const ips = ref<string[]>([]);
const port = ref(5173);
const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);
const base = ref(window.location.origin);
const qr = ref('');
const rows = ref<ResultRow[]>([]);
const cities = ref<Partial<Record<FeedAlgo, CityData>> | null>(null);
const simulating = ref(false);
let stop: (() => void) | null = null;

const joinUrl = computed(() => (room.value ? `${base.value.replace(/\/$/, '')}/#/join/${room.value.code}` : ''));
watch(joinUrl, async (u) => { qr.value = u ? await QRCode.toDataURL(u, { margin: 2, width: 420, color: { dark: '#000000', light: '#ffffff' } }) : ''; });

async function create(): Promise<void> {
  if (isLocal) {
    const info = await roomApi.info().catch(() => ({ ips: [] as string[], port: 5173 }));
    ips.value = info.ips;
    port.value = info.port;
    if (info.ips.length) base.value = `http://${info.ips[0]}:${window.location.port || info.port}`;
  }
  const r = await roomApi.create(hideMood.value);
  room.value = { code: r.code, token: r.hostToken };
  stop = watchRoom(r.code, (s) => { state.value = s; });
}
const startSwipe = async (): Promise<void> => { if (room.value) await roomApi.start(room.value.code, room.value.token); };

async function reveal(): Promise<void> {
  if (!room.value) return;
  await roomApi.reveal(room.value.code, room.value.token);
  rows.value = (await roomApi.results(room.value.code, room.value.token)).participants;
  simulating.value = true;
  // Plain copies: Vue reactive proxies cannot be sent to a Web Worker.
  const seeds = (m: ResultRow['mode']) => rows.value.filter((r) => r.mode === m).map((r) => ({ interest: [...r.seed.interest], tolerance: r.seed.tolerance, opinion: r.seed.opinion }));
  const worker = new SimWorker();
  worker.onmessage = (e: MessageEvent<Record<string, CityData>>) => { cities.value = e.data; simulating.value = false; worker.terminate(); };
  worker.postMessage({ seeds: Array.from({ length: 12 }, (_, i) => 101 + i * 7), groups: { infinite: seeds('engagement'), remedies: seeds('remedies') } });
}
onBeforeUnmount(() => { stop?.(); cancelAnimationFrame(raf); });

// The two real halves of the room
const avg = (xs: number[]): number => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
const pct = (x: number): string => `${Math.round(x * 100)}%`;
function half(mode: ResultRow['mode']) {
  const r = rows.value.filter((x) => x.mode === mode);
  const sided = r.filter((x) => x.summary.stancePosts >= 4);
  const locks = r.map((x) => x.summary.lockInPost).filter((x): x is number => x !== null).sort((a, b) => a - b);
  return {
    n: r.length,
    iStart: avg(r.map((x) => x.summary.intensityStart)), iEnd: avg(r.map((x) => x.summary.intensityEnd)),
    tunnel: avg(r.map((x) => x.summary.topShareLast10)),
    aligned: sided.length ? avg(sided.map((x) => x.summary.alignedEnd)) : null,
    lock: locks.length ? locks[Math.floor(locks.length / 2)] : null,
  };
}
const eng = computed(() => half('engagement'));
const rem = computed(() => half('remedies'));
const halves = (f: (h: ReturnType<typeof half>) => number, fmt: (v: number) => string) => [
  { label: 'Engagement feed', value: f(eng.value), text: fmt(f(eng.value)), color: 'var(--color-ember)' },
  { label: 'With remedies', value: f(rem.value), text: fmt(f(rem.value)), color: 'var(--color-voltage-violet)' },
];

// Debrief deck
const steps = ['reveal', 'intensity', 'tunnel', 'sides', 'city', 'grades'];
const index = ref(0);
const day = ref(0);
const playing = ref(false);
const canvasL = ref<HTMLCanvasElement | null>(null);
const canvasR = ref<HTMLCanvasElement | null>(null);
let raf = 0;
let last = 0;
function render(): void {
  const c = cities.value;
  if (!c) return;
  if (canvasL.value && c.infinite) drawCity(canvasL.value, c.infinite.display, day.value);
  if (canvasR.value && c.remedies) drawCity(canvasR.value, c.remedies.display, day.value);
}
watch([day, cities, index], async () => { await nextTick(); render(); });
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
</script>

<template>
  <div>
    <!-- Create -->
    <template v-if="!room">
      <div class="page-head">
        <div class="eyebrow">Group mode</div>
        <h1>Run it with a room</h1>
        <p class="lede">Project this screen. Everyone joins on their phone. Half of the room gets the engagement feed, the other half gets the feed with remedies, and nobody knows which. You reveal it at the end.</p>
      </div>
      <ol class="steps-list" style="margin: 0 0 28px">
        <li><b>1</b><strong>Join</strong><span class="small muted">Participants scan the QR code. No account, no name.</span></li>
        <li><b>2</b><strong>Scroll</strong><span class="small muted">About 5 minutes of 40 posts on their own phone.</span></li>
        <li><b>3</b><strong>Debrief</strong><span class="small muted">The two halves of the room, compared, then 30 days of simulation.</span></li>
      </ol>
      <div class="note" style="max-width: 640px; margin-bottom: 20px">
        <p style="margin: 0 0 8px">Participants will read: "Some posts deal with low mood and loneliness. You can skip any post. If you're going through a hard time, help is listed at the end."</p>
        <label class="check"><input type="checkbox" v-model="hideMood" /> Turn off the "Mood &amp; mental health" theme for the whole room</label>
      </div>
      <button class="btn primary big" data-testid="create-room" @click="create">Create a room</button>
    </template>

    <!-- Lobby and swiping -->
    <template v-else-if="state && state.status !== 'results'">
      <div class="grid two" style="align-items: center; gap: 40px">
        <div>
          <div class="eyebrow">{{ state.status === 'lobby' ? 'Room open' : 'Scrolling in progress' }}</div>
          <h1 style="font-size: clamp(32px, 4.5vw, 46px)">{{ state.status === 'lobby' ? 'Scan to join' : 'Phones down when you are done' }}</h1>
          <p class="muted" style="margin-top: 12px">Or open <b>{{ base.replace(/^https?:\/\//, '') }}</b> and enter the code</p>
          <div class="code" data-testid="room-code">{{ room.code }}</div>
          <div v-if="isLocal && ips.length" class="small muted" style="margin-top: 10px">
            Network address <select v-model="base"><option v-for="ip in ips" :key="ip" :value="`http://${ip}:${port}`">{{ ip }}</option></select>
          </div>
          <div class="bigpair" style="margin: 28px 0">
            <div><div class="label">in the room</div><div class="fig num" data-testid="count">{{ state.participants }}</div></div>
            <div v-if="state.status === 'swiping'"><div class="label">finished</div><div class="fig num" data-testid="done-count">{{ state.submitted }}</div></div>
          </div>
          <button v-if="state.status === 'lobby'" class="btn primary big" data-testid="start" :disabled="state.participants < 1" @click="startSwipe">Start scrolling</button>
          <button v-else class="btn primary big" data-testid="reveal" :disabled="state.submitted < 1" @click="reveal">Show the results</button>
        </div>
        <div v-if="qr && state.status === 'lobby'" class="qr"><img :src="qr" alt="QR code to join the room" /><p>Scan to join</p></div>
        <div v-else-if="state.status === 'swiping'" class="card">
          <h3>What is happening</h3>
          <p class="small muted" style="margin: 8px 0 0">Each phone gets 40 posts, picked live by its feed from every reaction and from how long the person stays. When most phones are finished, show the results.</p>
        </div>
      </div>
    </template>

    <!-- Debrief -->
    <template v-else-if="state && state.status === 'results'">
      <div v-if="simulating || !cities" class="loading"><div class="spin"></div>Simulating your room over 30 days</div>
      <StoryDeck v-else v-model="index" :steps="steps">
        <template #default="{ step }">
          <template v-if="step === 'reveal'">
            <div class="eyebrow">The reveal</div>
            <h2 data-testid="reveal-banner">{{ eng.n }} of you had the engagement feed. {{ rem.n }} of you had a feed with remedies. Nobody was told.</h2>
            <p class="lede">Same catalogue of posts, same start. The only difference was the rule that picked the next post.</p>
            <p class="how"><b>Engagement feed:</b> your favourite themes, one notch more intense each time, mostly from your own side. <b>With remedies:</b> intensity capped, themes mixed, the other side shown on purpose.</p>
          </template>
          <template v-else-if="step === 'intensity'">
            <div class="eyebrow">Escalation in this room</div>
            <h2>The engagement half ended at {{ eng.iEnd.toFixed(1) }} out of 4. The remedies half, at {{ rem.iEnd.toFixed(1) }}.</h2>
            <p class="lede">Average intensity of the last 8 posts each person saw. Both halves started around {{ ((eng.iStart + rem.iStart) / 2).toFixed(1) }}.</p>
            <div class="visual"><MetricCompare :rows="halves((h) => h.iEnd, (v) => v.toFixed(1))" :max="4" /></div>
          </template>
          <template v-else-if="step === 'tunnel'">
            <div class="eyebrow">The tunnel in this room</div>
            <h2>One theme took {{ pct(eng.tunnel) }} of the engagement half's last 10 posts.</h2>
            <p class="lede">With remedies: {{ pct(rem.tunnel) }}.</p>
            <div class="visual"><MetricCompare :rows="halves((h) => h.tunnel, pct)" :max="1" /></div>
            <p class="how">Small groups are noisy: with a handful of people, a gap between the halves can come from who happened to be where. Read it as an illustration.</p>
          </template>
          <template v-else-if="step === 'sides'">
            <div class="eyebrow">Taking sides in this room</div>
            <h2 v-if="eng.aligned !== null">For the engagement half, {{ pct(eng.aligned) }} of side-taking posts agreed with them by the end.</h2>
            <h2 v-else>Too few people reacted to divisive posts to measure this.</h2>
            <div class="visual">
              <div class="bar-row"><span>Engagement feed</span><span></span><span class="val"><b>{{ eng.aligned === null ? 'n/a' : pct(eng.aligned) }}</b></span></div>
              <div class="bar-row"><span>With remedies</span><span></span><span class="val"><b>{{ rem.aligned === null ? 'n/a' : pct(rem.aligned) }}</b></span></div>
              <div class="bar-row"><span>Stopped being neutral</span><span class="muted small">median post, engagement / remedies</span><span class="val"><b>{{ eng.lock ?? 'never' }} / {{ rem.lock ?? 'never' }}</b></span></div>
            </div>
          </template>
          <template v-else-if="step === 'city'">
            <div class="eyebrow">30 days later</div>
            <h2>Your room, inside a town of 700.</h2>
            <p class="lede">The yellow dots are you, the participants. Left: the engagement half. Right: the remedies half.</p>
            <div class="controls">
              <button class="btn primary" @click="toggle">{{ playing ? 'Pause' : day >= 30 ? 'Replay' : 'Play 30 days' }}</button>
              <input type="range" min="0" max="30" step="0.05" v-model.number="day" aria-label="Day" />
              <span class="day">Day {{ Math.floor(day) }}</span>
            </div>
            <div class="sim-layout">
              <div class="city"><div class="city-head"><b class="small">{{ CITY_LABEL.infinite }}</b></div><canvas ref="canvasL"></canvas></div>
              <div class="city"><div class="city-head"><b class="small">{{ CITY_LABEL.remedies }}</b></div><canvas ref="canvasR"></canvas></div>
            </div>
          </template>
          <template v-else-if="step === 'grades' && cities.infinite && cities.remedies">
            <div class="eyebrow">Day 30</div>
            <h2>{{ pct(cities.infinite.ensemble.extremeShare.median) }} extreme opinions with the engagement feed, {{ pct(cities.remedies.ensemble.extremeShare.median) }} with remedies.</h2>
            <div class="grades visual" style="grid-template-columns: 1fr 1fr">
              <div v-for="a in (['infinite', 'remedies'] as FeedAlgo[])" :key="a">
                <div class="small">{{ CITY_LABEL[a] }}</div>
                <div class="grade" :class="'g-' + cities[a]!.ensemble.grade">{{ cities[a]!.ensemble.grade }}</div>
                <div class="tiny muted">tolerance {{ cities[a]!.ensemble.meanTolerance.median.toFixed(1) }} · {{ Math.round(cities[a]!.ensemble.postsPerDay.median) }} posts a day</div>
              </div>
            </div>
            <p class="how">These results compare mechanisms under the model's assumptions. They are not predictions. Help for anyone who needs it: findahelpline.com, 988 (US), 116 123 (UK), 3114 (France).</p>
          </template>
        </template>
      </StoryDeck>
    </template>
    <div v-else class="loading"><div class="spin"></div>Connecting</div>
  </div>
</template>
