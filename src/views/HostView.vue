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
const simError = ref(false);
let stop: (() => void) | null = null;

const joinUrl = computed(() => (room.value ? `${base.value.replace(/\/$/, '')}/#/join/${room.value.code}` : ''));
watch(joinUrl, async (u) => { qr.value = u ? await QRCode.toDataURL(u, { margin: 1, width: 420, color: { dark: '#2c2e2a', light: '#ffffff' } }) : ''; });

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
  worker.onerror = () => { simulating.value = false; simError.value = true; worker.terminate(); };
  worker.postMessage({ seeds: Array.from({ length: 12 }, (_, i) => 101 + i * 7), groups: { infinite: seeds('engagement'), remedies: seeds('remedies') } });
}
onBeforeUnmount(() => { stop?.(); cancelAnimationFrame(raf); window.removeEventListener('resize', render); });

// The two real halves of the room
const LEVEL_WORD = ['', 'gentle', 'warm', 'heated', 'intense'];
const word = (v: number): string => LEVEL_WORD[Math.max(1, Math.min(4, Math.round(v)))];
const per100 = (x: number): number => Math.round(x * 100);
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
  { label: 'Engagement feed', value: f(eng.value), text: fmt(f(eng.value)), color: 'var(--color-coral-pop)' },
  { label: 'With remedies', value: f(rem.value), text: fmt(f(rem.value)), color: 'var(--color-fresh-grass)' },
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
watch(index, (i) => { if (steps[i] === 'city' && !playing.value) { day.value = 0; toggle(); } });
window.addEventListener('resize', render);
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
      <div class="lobby">
        <div class="lobby-main">
          <div class="eyebrow">{{ state.status === 'lobby' ? 'Room open' : 'Scrolling in progress' }}</div>
          <h2>{{ state.status === 'lobby' ? 'Scan the code to join' : 'Everyone is scrolling their own feed' }}</h2>
          <template v-if="state.status === 'lobby'">
            <p class="muted lobby-url">or open <b>{{ base.replace(/^https?:\/\//, '') }}</b> and type the code</p>
            <div class="code" data-testid="room-code">{{ room.code }}</div>
            <div v-if="isLocal && ips.length" class="small muted">
              Network address <select v-model="base"><option v-for="ip in ips" :key="ip" :value="`http://${ip}:${port}`">{{ ip }}</option></select>
            </div>
          </template>
          <p v-else class="lede">Each phone gets 40 posts picked live by its feed, from every reaction and from how long the person stays. When most phones are finished, show the results.</p>
          <div class="lobby-count">
            <div><span class="fig num" data-testid="count">{{ state.participants }}</span><span class="small muted">in the room</span></div>
            <div v-if="state.status === 'swiping'"><span class="fig num" data-testid="done-count">{{ state.submitted }}</span><span class="small muted">finished</span></div>
          </div>
          <div v-if="state.status === 'swiping'" class="track lobby-track"><div :style="{ width: (state.participants ? (state.submitted / state.participants) * 100 : 0) + '%' }"></div></div>
          <div>
            <button v-if="state.status === 'lobby'" class="btn primary big" data-testid="start" :disabled="state.participants < 1" @click="startSwipe">Start scrolling</button>
            <button v-else class="btn primary big" data-testid="reveal" :disabled="state.submitted < 1" @click="reveal">Show the results</button>
          </div>
        </div>
        <div v-if="qr && state.status === 'lobby'" class="qr lobby-qr"><img :src="qr" alt="QR code to join the room" /><p>Room {{ room.code }}</p></div>
        <div v-else-if="state.status === 'swiping'" class="qr lobby-qr lobby-wait">
          <div class="room-code-small">Room <b>{{ room.code }}</b></div>
          <p class="lede" style="text-align: left">Half of the phones have the engagement feed, half have the feed with remedies. Nobody knows which. You will reveal it at the debrief.</p>
        </div>
      </div>
    </template>

    <!-- Debrief -->
    <template v-else-if="state && state.status === 'results'">
      <div v-if="simError" class="note" role="alert">The simulation could not run in this browser. The comparison of the two halves is still valid: refresh to try again.</div>
      <div v-else-if="simulating || !cities" class="loading"><div class="spin"></div>Simulating your room over 30 days</div>
      <StoryDeck v-else title="Debrief" v-model="index" :steps="steps">
        <template #default="{ step }">
          <template v-if="step === 'reveal'">
            <div class="slide-center"></div>
            <div class="eyebrow">The reveal</div>
            <h2 data-testid="reveal-banner">{{ eng.n }} of you had the engagement feed. {{ rem.n }} of you had a feed with remedies. Nobody was told.</h2>
            <p class="lede">Same catalogue of posts, same start. The only difference was the rule that picked the next post.</p>
            <p class="how"><b>Engagement feed:</b> your favourite themes, one notch more intense each time, mostly from your own side. <b>With remedies:</b> intensity capped, themes mixed, the other side shown on purpose.</p>
          </template>
          <template v-else-if="step === 'intensity'">
            <div class="eyebrow">Escalation in this room</div>
            <h2>In 40 posts, the engagement half went from {{ word(eng.iStart) }} posts to {{ word(eng.iEnd) }} ones.</h2>
            <p class="lede">The remedies half ended on {{ word(rem.iEnd) }} posts. Everyone started in the same place: the only difference was the rule that picked the next post.</p>
            <div class="visual"><MetricCompare :rows="halves((h) => h.iEnd, (v) => v.toFixed(1))" :max="4" /></div>
            <p class="how"><b>The scale.</b> 1 gentle (a recipe), 2 warm (a strong opinion), 3 heated (blame, outrage), 4 intense (ultimatums, fear). The bars show the average of each person's last 8 posts.</p>
          </template>
          <template v-else-if="step === 'tunnel'">
            <div class="eyebrow">The tunnel in this room</div>
            <h2>By the end, {{ Math.round(eng.tunnel * 10) }} of the engagement half's last 10 posts were about the same topic.</h2>
            <p class="lede">For the remedies half: {{ Math.round(rem.tunnel * 10) }} out of 10. The engagement feed keeps serving the topic you react to.</p>
            <div class="visual"><MetricCompare :rows="halves((h) => h.tunnel, pct)" :max="1" /></div>
            <p class="how">Small groups are noisy: with a handful of people, a gap between the halves can come from who happened to be where. Read it as an illustration.</p>
          </template>
          <template v-else-if="step === 'sides'">
            <div class="eyebrow">Taking sides in this room</div>
            <h2 v-if="eng.aligned !== null">By the end, {{ per100(eng.aligned) }} out of 100 opinions the engagement half saw already agreed with them.</h2>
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
            <p class="lede">Yellow dots are you. Left: the engagement half. Right: the remedies half.</p>
            <div class="slide-cities">
            <div class="controls">
              <button class="btn primary" @click="toggle">{{ playing ? 'Pause' : day >= 30 ? 'Replay' : 'Play 30 days' }}</button>
              <input type="range" min="0" max="30" step="0.05" v-model.number="day" aria-label="Day" />
              <span class="day">Day {{ Math.floor(day) }}</span>
            </div>
            <div class="sim-layout">
              <div class="city"><div class="city-head"><b class="small">{{ CITY_LABEL.infinite }}</b></div><canvas ref="canvasL"></canvas></div>
              <div class="city"><div class="city-head"><b class="small">{{ CITY_LABEL.remedies }}</b></div><canvas ref="canvasR"></canvas></div>
            </div>
            </div>
          </template>
          <template v-else-if="step === 'grades' && cities.infinite && cities.remedies">
            <div class="eyebrow">Day 30</div>
            <h2>After 30 days, {{ per100(cities.infinite.ensemble.extremeShare.median) }} people out of 100 had become hardliners with the engagement feed. {{ per100(cities.remedies.ensemble.extremeShare.median) }} with remedies.</h2>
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
