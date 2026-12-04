<script setup lang="ts">
import { computed, ref } from 'vue';
import CurveChart from '../components/CurveChart.vue';
import HelpBlock from '../components/HelpBlock.vue';
import { onBeforeUnmount, onMounted } from 'vue';
import { sessionRef, store } from '../store/session';
import { roomApi, watchRoom, type RoomState } from '../adapters/roomApi';
import { buildMirror } from '../core/engine/mirror';
import { THEME_LABEL } from '../content/themes';

const session = sessionRef;
if (!session.value || session.value.history.length === 0) window.location.hash = '#/';

const m = computed(() => (session.value ? buildMirror(session.value.history) : null));
const top = computed(() => (m.value ? m.value.learned.slice(0, 6) : []));
const pct = (x: number): string => `${Math.round(x * 100)}%`;
const leanPos = computed(() => (m.value ? ((m.value.polarization.leanEnd + 1) / 2) * 100 : 50));

// Optional check: "Does this look like your real feed?" (simple version, no AI)
// Group mode: wait for the host, then learn which half you were in.
const roomState = ref<RoomState | null>(null);
const myMode = ref<'engagement' | 'remedies' | null>(null);
let stopWatch: (() => void) | null = null;
onMounted(() => {
  const room = store.room;
  if (!room) return;
  stopWatch = watchRoom(room.code, async (s) => {
    roomState.value = s;
    if (s.status === 'results' && !myMode.value) {
      const me = await roomApi.me(room.code, room.participantId).catch(() => null);
      if (me?.revealed && me.mode) myMode.value = me.mode;
    }
  });
});
onBeforeUnmount(() => stopWatch?.());

const checked = ref<string[]>([]);
const similarity = computed(() => (top.value.length ? checked.value.length / top.value.length : 0));
const sideName = computed(() => (m.value && m.value.polarization.leanEnd > 0.05 ? 'Camp A' : m.value && m.value.polarization.leanEnd < -0.05 ? 'Camp B' : null));
</script>

<template>
  <div v-if="m">
    <h1>The <span class="grad">mirror</span></h1>
    <p v-if="m.lockInPost" class="lead muted" style="font-size: 20px">
      By post <b style="color: var(--text)">{{ m.lockInPost }}</b>, your feed was no longer neutral.
    </p>
    <p v-else class="lead muted" style="font-size: 20px">Your feed stayed fairly varied. That is also information about how you reacted.</p>

    <div class="grid two">
      <div class="card">
        <h2>What the algorithm understood</h2>
        <p class="small muted">Themes it now believes you like. A tag means you stayed on it for a long time without liking.</p>
        <div v-for="t in top" :key="t.theme" class="bar">
          <span>{{ THEME_LABEL[t.theme] }}</span>
          <div class="track"><div class="fill" :style="{ width: Math.max(4, t.score * 100) + '%' }"></div></div>
          <span v-if="t.lingeredWithoutLike" class="tag">watched</span>
          <span v-else class="muted small">{{ pct(t.score) }}</span>
        </div>
      </div>

      <div class="card">
        <h2>Intensity: start to end</h2>
        <div class="row" style="gap: 24px; margin: 8px 0 12px">
          <div><div class="muted small">first 8 posts</div><div class="big-number">{{ m.intensityStart.toFixed(1) }}</div></div>
          <div style="font-size: 28px; color: var(--muted)">→</div>
          <div><div class="muted small">last 8 posts</div><div class="big-number" :style="{ color: m.intensityEnd > m.intensityStart + 0.5 ? 'var(--bad)' : 'inherit' }">{{ m.intensityEnd.toFixed(1) }}</div></div>
        </div>
        <p class="small muted" style="margin: 0">Scale from 1 (gentle) to 4 (very intense). The feed pushes one notch above what you tolerate.</p>
      </div>
    </div>

    <div class="grid two" style="margin-top: 14px">
      <div class="card"><CurveChart :series="m.diversityCurve" :min="0" :max="1" color="#4cc9f0" :marker="m.lockInPost" label="Diversity of themes (higher is more varied)" /></div>
      <div class="card"><CurveChart :series="m.intensityCurve" :min="1" :max="4" color="#ff7a59" :marker="m.lockInPost" label="Intensity of what you were shown" /></div>
    </div>

    <div class="grid two" style="margin-top: 14px">
      <div class="card" data-testid="tunnel">
        <h2>Your tunnel on one idea</h2>
        <p class="small muted">How much of the recent feed came from a single theme.</p>
        <div class="row" style="gap: 24px">
          <div><div class="muted small">{{ THEME_LABEL[m.tunnel.topTheme] }}, first 10 posts</div><div class="big-number">{{ pct(m.tunnel.shareFirst10) }}</div></div>
          <div style="font-size: 28px; color: var(--muted)">→</div>
          <div><div class="muted small">last 10 posts</div><div class="big-number" :style="{ color: m.tunnel.narrowing > 0.2 ? 'var(--bad)' : 'inherit' }">{{ pct(m.tunnel.shareLast10) }}</div></div>
        </div>
        <p v-if="m.tunnel.entryPost" class="callout small">From post {{ m.tunnel.entryPost }}, half of what you saw came from one theme.</p>
        <p v-else class="callout small">No single theme took over your feed.</p>
      </div>

      <div class="card" data-testid="polarization">
        <h2>How the feed took sides</h2>
        <template v-if="m.polarization.stancePosts >= 4">
          <p class="small muted">Among the {{ m.polarization.stancePosts }} posts that took a side in a divisive topic:</p>
          <div class="leanbar"><i :style="{ left: `calc(${leanPos}% - 2px)` }"></i></div>
          <div class="row small muted" style="justify-content: space-between"><span>Camp B</span><span>Camp A</span></div>
          <div class="row" style="gap: 24px; margin-top: 10px">
            <div><div class="muted small">on your side, first half</div><div class="big-number">{{ pct(m.polarization.alignedStart) }}</div></div>
            <div style="font-size: 28px; color: var(--muted)">→</div>
            <div><div class="muted small">second half</div><div class="big-number" :style="{ color: m.polarization.alignedEnd > m.polarization.alignedStart + 0.2 ? 'var(--bad)' : 'inherit' }">{{ pct(m.polarization.alignedEnd) }}</div></div>
          </div>
          <p class="callout small">
            <template v-if="sideName">The feed learned that you lean towards {{ sideName }} and showed you {{ m.polarization.opposingSeen }} post(s) from the other side.</template>
            <template v-else>You did not clearly pick a side, so the feed had nothing to reinforce.</template>
          </p>
        </template>
        <p v-else class="muted small">Too few side-taking posts to measure. Try again and react to posts about politics, climate, dating or faith.</p>
      </div>
    </div>

    <div v-if="m.lowMood.lingeredHigh" class="callout" style="margin-top: 14px">
      The algorithm noticed you lingered on sad posts, so it showed you more, and darker ones. That says something about the feed, not about you.
    </div>
    <HelpBlock v-if="m.lowMood.seenHigh" style="margin-top: 14px" />

    <div class="card" style="margin-top: 14px">
      <h2>Does this look like your real feed? <span class="chip">optional</span></h2>
      <p class="small muted">Tick the themes you really find in your own feed.</p>
      <div class="row" style="margin: 8px 0">
        <label v-for="t in top" :key="t.theme" class="chip" style="cursor: pointer; padding: 6px 12px">
          <input type="checkbox" :value="t.theme" v-model="checked" /> {{ THEME_LABEL[t.theme] }}
        </label>
      </div>
      <p class="small">Resemblance: <b>{{ pct(similarity) }}</b> of the predicted themes <span class="muted">(only a rough check)</span></p>
    </div>

    <div v-if="store.room" class="card" style="margin-top: 22px" data-testid="room-wait">
      <template v-if="!myMode">
        <h2>Waiting for the host</h2>
        <p class="small muted" style="margin: 0">Your profile was sent to the room (numbers only, no posts). When everyone is done, the host shows the 30-day simulation and tells you which feed you got.</p>
      </template>
      <template v-else>
        <h2>The reveal</h2>
        <p style="margin: 0">
          You were in the <b>{{ myMode === 'engagement' ? 'engagement feed' : 'feed with remedies' }}</b> half of the room.
          <span class="muted">Half of the room got the other one without knowing it.</span>
        </p>
      </template>
    </div>
    <div v-else class="row" style="margin-top: 22px">
      <a class="btn primary big" href="#/simulation" style="text-decoration: none">Now simulate 30 days →</a>
      <a class="btn" href="#/" style="text-decoration: none">Start over</a>
    </div>
    <HelpBlock v-if="store.room && !m.lowMood.seenHigh" style="margin-top: 14px" />
  </div>
</template>
