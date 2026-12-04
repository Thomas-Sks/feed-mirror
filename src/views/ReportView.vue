<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import StoryDeck from '../components/StoryDeck.vue';
import { CITY_LABEL, ensureSimulation, simState, SEEDS } from '../store/simulation';
import { sessionRef } from '../store/session';
import { REAL_WORLD_CARDS } from '../content/realWorldCards';
import type { FeedAlgo } from '../core/domain/types';
import type { EnsembleResult } from '../core/engine/metrics';

if (!sessionRef.value || sessionRef.value.history.length === 0) window.location.hash = '#/';
onMounted(ensureSimulation);

// Six slides: verdict, polarisation, escalation and time, the tunnel, your dot, real life + limits.
const ALGOS: FeedAlgo[] = ['infinite', 'remedies', 'chronological'];
const steps = ['grades', 'polarisation', 'escalation', 'tunnel', 'you', 'reallife'];
const index = ref(0);
const CARD_IDS = ['escalation', 'bubble', 'addictive', 'mental-health'];
const cards = REAL_WORLD_CARDS.filter((c) => CARD_IDS.includes(c.id));

const e = computed(() => simState.cities ? (Object.fromEntries(ALGOS.map((a) => [a, simState.cities![a].ensemble])) as Record<FeedAlgo, EnsembleResult>) : null);
const LEVEL_WORD = ['', 'gentle', 'warm', 'heated', 'intense'];
const word = (v: number): string => LEVEL_WORD[Math.max(1, Math.min(4, Math.round(v)))];
const per100 = (x: number): number => Math.round(x * 100);
const times = (a: number, b: number): string => (b > 0 ? `${Math.round(a / b)}×` : 'far more');
const oneIn = (x: number): string => (x < 0.02 ? 'almost nobody' : x > 0.45 ? 'about half of people' : `1 person in ${Math.round(1 / x)}`);
const startTolerance = computed(() => {
  const t = simState.cities?.infinite.display.toleranceByDay[0];
  if (!t) return 2;
  let s = 0;
  for (let i = 0; i < t.length; i++) s += t[i];
  return s / t.length;
});

/** Why each feed got its grade, in plain words: the strongest effects first. */
function reasons(a: FeedAlgo): string[] {
  const r = e.value![a];
  const out: string[] = [];
  out.push(r.extremeShare.median > 0.2
    ? `Polarises: ${per100(r.extremeShare.median)} in 100 people become hardliners`
    : `Keeps opinions moderate: ${per100(r.extremeShare.median)} in 100 hardliners`);
  out.push(r.meanTolerance.median > 3
    ? `Escalates: ${word(r.meanTolerance.median)} posts start to feel normal`
    : `No escalation: people stay used to ${word(r.meanTolerance.median)} posts`);
  out.push(r.postsPerDay.median > 30
    ? `Hooks: people scroll to the ${Math.round(r.postsPerDay.median)}-post daily cap`
    : `Stops at ${Math.round(r.postsPerDay.median)} posts a day`);
  return out;
}
const bad = (a: FeedAlgo): boolean => ['D', 'E', 'F'].includes(e.value![a].grade);

function userPath(a: FeedAlgo) {
  const d = simState.cities?.[a].display;
  if (!d || d.firstInjected < 0) return null;
  const u = d.firstInjected;
  return { op0: d.opinionByDay[0][u], op1: d.opinionByDay[30][u], t0: d.toleranceByDay[0][u], t1: d.toleranceByDay[30][u] };
}
const shift = (p: { op0: number; op1: number }): string => {
  const d = Math.abs(p.op1) - Math.abs(p.op0);
  return d > 0.15 ? 'much more convinced' : d > 0.05 ? 'a bit more convinced' : 'about the same';
};
</script>

<template>
  <div>
    <div v-if="!e" class="loading"><div class="spin"></div>Preparing the results</div>

    <StoryDeck v-else title="Results, day 30" v-model="index" :steps="steps" finish-label="Start again" finish-href="#/">
      <template #default="{ step }">
        <!-- 1. Verdict -->
        <template v-if="step === 'grades'">
          <div class="eyebrow">The verdict</div>
          <h2>Same 700 people, same start. Only the feed changed.</h2>
          <div class="grades visual">
            <div v-for="a in ALGOS" :key="a" :data-testid="'grade-' + a">
              <div class="small">{{ CITY_LABEL[a] }}</div>
              <div class="grade" :class="'g-' + e[a].grade">{{ e[a].grade }}</div>
              <ul class="reasons">
                <li v-for="r in reasons(a)" :key="r" :class="{ neg: bad(a) }">{{ r }}</li>
              </ul>
            </div>
          </div>
          <p class="how grade-how"><b>How the grade works.</b> A is healthy, F is harmful. It combines four things: how many people become hardliners, how intense the posts they get used to, how long they scroll, and how segregated friendships become. Medians over {{ SEEDS.length }} random runs.</p>
        </template>

        <!-- 2. Polarisation -->
        <template v-else-if="step === 'polarisation'">
          <div class="eyebrow">Polarisation</div>
          <h2>The infinite feed pulls the town apart.</h2>
          <div class="facts visual">
            <div><span class="fig num">{{ per100(e.infinite.extremeShare.median) }}</span><p>people in 100 became <b>hardliners</b> on the infinite feed. With remedies: <b>{{ per100(e.remedies.extremeShare.median) }}</b>.</p></div>
            <div><span class="fig num">{{ per100(e.infinite.echoShareLastWeek.median) }}</span><p>opinions in 100 that people met <b>already agreed with them</b>. With remedies: <b>{{ per100(e.remedies.echoShareLastWeek.median) }}</b>.</p></div>
            <div><span class="fig num">{{ times(e.infinite.campGap.median, e.remedies.campGap.median) }}</span><p><b>further apart</b>: the distance between the two camps, compared with remedies.</p></div>
          </div>
          <p class="how"><b>Why.</b> People drift towards the posts they engage with and push back against aggressive posts from the other side. The infinite feed is set to serve their own side 85% of the time (remedies: 70%), so nothing pulls them back. The hardliners and the gap are what the town does with that.</p>
        </template>

        <!-- 3. Escalation and time -->
        <template v-else-if="step === 'escalation'">
          <div class="eyebrow">Escalation and time</div>
          <h2>Posts that shocked people on day 1 felt normal by day 30.</h2>
          <div class="facts visual">
            <div><span class="fig num fig-word">{{ word(startTolerance) }} → {{ word(e.infinite.meanTolerance.median) }}</span><p>what people got used to on the infinite feed. With remedies they stayed on <b>{{ word(e.remedies.meanTolerance.median) }}</b> posts.</p></div>
            <div><span class="fig num">{{ Math.round(e.infinite.postsPerDay.median) }}</span><p>posts a day on the infinite feed, against <b>{{ Math.round(e.remedies.postsPerDay.median) }}</b> with remedies: <b>{{ times(e.infinite.postsPerDay.median, e.remedies.postsPerDay.median) }}</b> the time.</p></div>
          </div>
          <p class="how"><b>The scale.</b> Gentle: a recipe. Warm: a strong opinion. Heated: blame, outrage. Intense: ultimatums, fear, us against them. Posts a day are the model's caps: 60 for the infinite feed, a break after 15 for the others.</p>
        </template>

        <!-- 4. Tunnel -->
        <template v-else-if="step === 'tunnel'">
          <div class="slide-center"></div>
          <div class="eyebrow">The tunnel</div>
          <h2>On the infinite feed, {{ oneIn(e.infinite.deepTunnelShare.median) }} ended up seeing mostly one topic.</h2>
          <p class="lede">For them, one theme filled more than 40% of their last week. With remedies: {{ oneIn(e.remedies.deepTunnelShare.median) }}. Chronological: {{ oneIn(e.chronological.deepTunnelShare.median) }}.</p>
          <p class="how"><b>Why.</b> Every post that pays off raises the expectation for that topic (a model from neuroscience called reward prediction error), so the feed shows more of it, and the loop tightens.</p>
        </template>

        <!-- 5. You -->
        <template v-else-if="step === 'you'">
          <div class="eyebrow">Your dot</div>
          <h2>The same you, three different months.</h2>
          <div class="visual">
            <template v-for="a in ALGOS" :key="a">
              <div v-if="userPath(a)" class="bar-row you-row">
                <span>{{ CITY_LABEL[a] }}</span>
                <span>{{ shift(userPath(a)!) }}</span>
                <span class="muted">used to {{ word(userPath(a)!.t1) }} posts</span>
              </div>
            </template>
          </div>
          <p class="how">Your profile from the 40 posts, dropped into each town. "Convinced" means moving further towards one camp.</p>
        </template>

        <!-- 6. Real life and limits -->
        <template v-else-if="step === 'reallife'">
          <div class="eyebrow">In real life</div>
          <h2>What studies and regulators found.</h2>
          <div class="rl-grid">
            <div v-for="c in cards" :key="c.id" class="rl">
              <b>{{ c.title }}</b>
              <p>{{ c.short }}</p>
              <p class="rl-cav">{{ c.shortCaveat }} <a :href="c.url" target="_blank" rel="noopener">Source</a></p>
            </div>
          </div>
          <p class="how"><b>This model compares mechanisms; it does not predict people.</b> Real studies of a chronological feed found no change in political attitudes after 3 months. No feed is shown here to cause depression. Need to talk? findahelpline.com · 988 (US) · 116 123 (UK) · 3114 (France).</p>
        </template>
      </template>
    </StoryDeck>
  </div>
</template>
