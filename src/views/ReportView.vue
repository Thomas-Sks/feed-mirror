<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import HelpBlock from '../components/HelpBlock.vue';
import { CITY_LABEL, ensureSimulation, simState, SEEDS } from '../store/simulation';
import { sessionRef } from '../store/session';
import { REAL_WORLD_CARDS } from '../content/realWorldCards';
import { buildMirror } from '../core/engine/mirror';
import type { FeedAlgo } from '../core/domain/types';

if (!sessionRef.value || sessionRef.value.history.length === 0) window.location.hash = '#/';
onMounted(ensureSimulation);

const algos: FeedAlgo[] = ['infinite', 'remedies', 'chronological'];
const cities = computed(() => simState.cities);
const pct = (x: number): string => `${Math.round(x * 100)}%`;
const mirror = computed(() => (sessionRef.value ? buildMirror(sessionRef.value.history) : null));
const showMore = ref(false);
const mainCards = computed(() => REAL_WORLD_CARDS.filter((c) => ['escalation', 'bubble', 'addictive', 'profiling'].includes(c.id)));
const moreCards = computed(() => REAL_WORLD_CARDS.filter((c) => !['escalation', 'bubble', 'addictive', 'profiling'].includes(c.id)));

function userPath(a: FeedAlgo): { op0: number; op1: number; t0: number; t1: number } | null {
  const d = cities.value?.[a].display;
  if (!d || d.firstInjected < 0) return null;
  const u = d.firstInjected;
  return { op0: d.opinionByDay[0][u], op1: d.opinionByDay[30][u], t0: d.toleranceByDay[0][u], t1: d.toleranceByDay[30][u] };
}
const rng = (r: { min: number; max: number }, f: (v: number) => string): string => `${f(r.min)} to ${f(r.max)}`;
</script>

<template>
  <div>
    <h1>The <span class="grad">report</span></h1>
    <p class="muted">
      Medians over {{ SEEDS.length }} random seeds, with the range in small print. These results compare mechanisms under the model's assumptions.
      They are not predictions.
    </p>
    <div v-if="!cities" class="skeleton"><div class="spin"></div>Preparing the report...</div>

    <template v-else>
      <div class="grid three">
        <div v-for="a in algos" :key="a" class="card" :data-testid="'grade-' + a">
          <h3>{{ CITY_LABEL[a] }}</h3>
          <div class="grade" :class="'g-' + cities[a].ensemble.grade">{{ cities[a].ensemble.grade }}</div>
          <div class="kpi"><span>Extreme opinions</span><div style="text-align: right"><b>{{ pct(cities[a].ensemble.extremeShare.median) }}</b><small>{{ rng(cities[a].ensemble.extremeShare, pct) }}</small></div></div>
          <div class="kpi"><span>Tolerated intensity</span><div style="text-align: right"><b>{{ cities[a].ensemble.meanTolerance.median.toFixed(1) }}</b><small>{{ rng(cities[a].ensemble.meanTolerance, (v) => v.toFixed(1)) }}</small></div></div>
          <div class="kpi"><span>Posts per day</span><div style="text-align: right"><b>{{ Math.round(cities[a].ensemble.postsPerDay.median) }}</b><small>{{ rng(cities[a].ensemble.postsPerDay, (v) => Math.round(v).toString()) }}</small></div></div>
          <div class="kpi"><span>Stuck on one idea<br /><span class="muted small">people with one theme over 40%</span></span><div style="text-align: right"><b>{{ pct(cities[a].ensemble.deepTunnelShare.median) }}</b><small>{{ rng(cities[a].ensemble.deepTunnelShare, pct) }}</small></div></div>
          <div class="kpi"><span>Echo<br /><span class="muted small">side-taking posts from own camp</span></span><div style="text-align: right"><b>{{ pct(cities[a].ensemble.echoShareLastWeek.median) }}</b><small>{{ rng(cities[a].ensemble.echoShareLastWeek, pct) }}</small></div></div>
          <div class="kpi"><span>Camp gap<br /><span class="muted small">distance between the two sides, 0 to 2</span></span><div style="text-align: right"><b>{{ cities[a].ensemble.campGap.median.toFixed(2) }}</b><small>{{ rng(cities[a].ensemble.campGap, (v) => v.toFixed(2)) }}</small></div></div>
        </div>
      </div>

      <div class="grid two" style="margin-top: 14px">
        <div class="card">
          <h2>What happened to you</h2>
          <p class="small muted">Your white dot, from day 0 to day 30, with the same starting point in each city.</p>
          <template v-for="a in algos" :key="a">
            <div v-if="userPath(a)" class="kpi">
              <span>{{ CITY_LABEL[a] }}</span>
              <div style="text-align: right">
                <b>opinion {{ userPath(a)!.op0.toFixed(2) }} → {{ userPath(a)!.op1.toFixed(2) }}</b>
                <small>tolerated intensity {{ userPath(a)!.t0.toFixed(1) }} → {{ userPath(a)!.t1.toFixed(1) }}</small>
              </div>
            </div>
          </template>
        </div>
        <div class="card">
          <h2>Reading the numbers</h2>
          <p class="small">In this model the chronological feed does much better than the infinite feed. Real studies of a chronological feed on Facebook and Instagram found no measurable change in political attitudes after 3 months.</p>
          <p class="small muted" style="margin-bottom: 0">Both are true. The model compares mechanisms (escalation, lock-in, tie cutting). It does not predict what a feed does to a real person, and it does not say a chronological feed reduces polarisation.</p>
        </div>
      </div>

      <div v-if="mirror" class="card" style="margin-top: 14px">
        <h2>The 40 posts, in one line</h2>
        <p class="small" style="margin: 0">
          Intensity {{ mirror.intensityStart.toFixed(1) }} → {{ mirror.intensityEnd.toFixed(1) }}.
          One theme made up {{ pct(mirror.tunnel.shareLast10) }} of your last 10 posts.
          <span v-if="mirror.polarization.stancePosts >= 4">Side-taking posts on your side: {{ pct(mirror.polarization.alignedStart) }} then {{ pct(mirror.polarization.alignedEnd) }}.</span>
        </p>
      </div>

      <h2 style="margin-top: 28px">In real life</h2>
      <p class="small muted">What research and regulators say. The words are exposure and association, never cause.</p>
      <div class="grid two">
        <div v-for="c in mainCards" :key="c.id" class="card rw">
          <h3>{{ c.title }}</h3>
          <p class="small">{{ c.claim }}</p>
          <p class="cav">Caveat: {{ c.caveat }}</p>
          <p class="src"><a :href="c.url" target="_blank" rel="noopener">{{ c.source }}</a></p>
        </div>
      </div>
      <button class="btn small" style="margin-top: 12px" @click="showMore = !showMore">{{ showMore ? 'Hide' : 'Show' }} more studies</button>
      <div v-if="showMore" class="grid two" style="margin-top: 12px">
        <div v-for="c in moreCards" :key="c.id" class="card rw">
          <h3>{{ c.title }}</h3>
          <p class="small">{{ c.claim }}</p>
          <p class="cav">Caveat: {{ c.caveat }}</p>
          <p class="src"><a :href="c.url" target="_blank" rel="noopener">{{ c.source }}</a></p>
        </div>
      </div>

      <HelpBlock style="margin-top: 24px" />
      <div class="row" style="margin-top: 18px"><a class="btn" href="#/" style="text-decoration: none">Start again</a></div>
    </template>
  </div>
</template>
