<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import StoryDeck from '../components/StoryDeck.vue';
import MetricCompare from '../components/MetricCompare.vue';
import HelpBlock from '../components/HelpBlock.vue';
import { CITY_LABEL, ensureSimulation, simState, SEEDS } from '../store/simulation';
import { sessionRef } from '../store/session';
import { REAL_WORLD_CARDS } from '../content/realWorldCards';
import type { FeedAlgo } from '../core/domain/types';
import type { EnsembleResult, Range } from '../core/engine/metrics';

if (!sessionRef.value || sessionRef.value.history.length === 0) window.location.hash = '#/';
onMounted(ensureSimulation);

const ALGOS: FeedAlgo[] = ['infinite', 'remedies', 'chronological'];
const COLOR: Record<FeedAlgo, string> = { infinite: 'var(--color-coral-pop)', remedies: 'var(--color-fresh-grass)', chronological: 'var(--color-sky-pop)' };
const cards = REAL_WORLD_CARDS;
const steps = ['grades', 'extremes', 'tolerance', 'screen', 'tunnel', 'echo', 'gap', 'you', 'caveat', ...cards.map((c) => 'card-' + c.id), 'end'];
const index = ref(0);

const e = computed(() => simState.cities ? (Object.fromEntries(ALGOS.map((a) => [a, simState.cities![a].ensemble])) as Record<FeedAlgo, EnsembleResult>) : null);
const pct = (x: number): string => `${Math.round(x * 100)}%`;
const f1 = (x: number): string => x.toFixed(1);
const f2 = (x: number): string => x.toFixed(2);
const int = (x: number): string => String(Math.round(x));
type Key = 'extremeShare' | 'meanTolerance' | 'postsPerDay' | 'deepTunnelShare' | 'echoShareLastWeek' | 'campGap';
function rows(key: Key, fmt: (v: number) => string) {
  return ALGOS.map((a) => {
    const r: Range = e.value![a][key];
    return { label: CITY_LABEL[a], value: r.median, text: fmt(r.median), range: r.min === r.max ? undefined : `${fmt(r.min)} to ${fmt(r.max)}`, color: COLOR[a] };
  });
}
const times = (a: number, b: number): string => (b > 0 ? `${(a / b).toFixed(0)} times` : 'far');
// Plain-language helpers
const LEVEL_WORD = ['', 'gentle', 'warm', 'heated', 'intense'];
const word = (v: number): string => LEVEL_WORD[Math.max(1, Math.min(4, Math.round(v)))];
const per100 = (x: number): number => Math.round(x * 100);
const oneIn = (x: number): string => (x < 0.02 ? 'almost nobody' : x > 0.45 ? 'about half of people' : `about 1 person in ${Math.round(1 / x)}`);
const startTolerance = computed(() => {
  const d = simState.cities?.infinite.display;
  if (!d) return 2;
  const t = d.toleranceByDay[0];
  let s = 0;
  for (let i = 0; i < t.length; i++) s += t[i];
  return s / t.length;
});

function userPath(a: FeedAlgo) {
  const d = simState.cities?.[a].display;
  if (!d || d.firstInjected < 0) return null;
  const u = d.firstInjected;
  return { op0: d.opinionByDay[0][u], op1: d.opinionByDay[30][u], t0: d.toleranceByDay[0][u], t1: d.toleranceByDay[30][u] };
}
const card = (step: string) => cards.find((c) => 'card-' + c.id === step)!;
</script>

<template>
  <div>
    <div v-if="!e" class="loading"><div class="spin"></div>Preparing the results</div>

    <StoryDeck v-else title="Results, day 30" v-model="index" :steps="steps" finish-label="Start again" finish-href="#/">
      <template #default="{ step }">
        <template v-if="step === 'grades'">
          <div class="eyebrow">Overall</div>
          <h2>Same people, same start. Only the feed changed.</h2>
          <p class="lede">Each grade combines four things: how segregated friendships became, how many people ended up extreme, how intense their feed got and how much time they spent scrolling.</p>
          <div class="grades visual">
            <div v-for="a in ALGOS" :key="a" :data-testid="'grade-' + a">
              <div class="small">{{ CITY_LABEL[a] }}</div>
              <div class="grade" :class="'g-' + e[a].grade">{{ e[a].grade }}</div>
              <div class="tiny muted">score {{ Math.round(e[a].score.median) }} / 100</div>
            </div>
          </div>
          <p class="how"><b>Medians over {{ SEEDS.length }} random runs.</b> They compare mechanisms; they are not predictions. Next: the details, one number at a time.</p>
        </template>

        <template v-else-if="step === 'extremes'">
          <div class="eyebrow">Polarisation</div>
          <h2>After a month on the infinite feed, {{ per100(e.infinite.extremeShare.median) }} people out of 100 had become hardliners.</h2>
          <p class="lede">With the feed with remedies, {{ per100(e.remedies.extremeShare.median) }} out of 100. Same people, same mostly moderate opinions on day 1: only the feed changed.</p>
          <div class="visual"><MetricCompare :rows="rows('extremeShare', pct)" :max="1" /></div>
          <p class="how"><b>What "hardliner" means here.</b> Someone close to one end of the map, firmly in camp A or camp B (beyond 0.6 on a scale from -1 to +1). The model pulls people towards the posts they engage with (bounded confidence), with a boomerang when an aggressive post comes from the other side.</p>
        </template>

        <template v-else-if="step === 'tolerance'">
          <div class="eyebrow">Escalation</div>
          <h2>Posts that shocked people on day 1 felt normal by day 30.</h2>
          <p class="lede">On day 1 people were used to <b>{{ word(startTolerance) }}</b> posts. After a month of the infinite feed, to <b>{{ word(e.infinite.meanTolerance.median) }}</b> ones: angry, us against them. With remedies: <b>{{ word(e.remedies.meanTolerance.median) }}</b>.</p>
          <div class="visual"><MetricCompare :rows="rows('meanTolerance', f1)" :max="4" /></div>
          <p class="how"><b>The scale.</b> 1 gentle (a recipe), 2 warm (a strong opinion), 3 heated (blame, outrage), 4 intense (ultimatums, fear). It eases a little every night.</p>
        </template>

        <template v-else-if="step === 'screen'">
          <div class="eyebrow">Time</div>
          <h2>The infinite feed kept people scrolling {{ times(e.infinite.postsPerDay.median, e.remedies.postsPerDay.median) }} longer.</h2>
          <p class="lede" style="margin-bottom: 6px">{{ int(e.infinite.postsPerDay.median) }} posts a day instead of {{ int(e.remedies.postsPerDay.median) }}.</p>
          <p class="lede">The infinite feed keeps serving as long as something hooks. The feed with remedies suggests a break, and the chronological feed simply runs out of new posts.</p>
          <div class="visual"><MetricCompare :rows="rows('postsPerDay', int)" :max="60" /></div>
          <p class="how"><b>How it is measured.</b> Posts seen per person per day, averaged over the month. The cap of 60 is a model choice.</p>
        </template>

        <template v-else-if="step === 'tunnel'">
          <div class="eyebrow">The tunnel</div>
          <h2>On the infinite feed, {{ oneIn(e.infinite.deepTunnelShare.median) }} ended up seeing mostly one topic.</h2>
          <p class="lede">Their last week was dominated by a single theme: the one that hooked them first. With remedies or a chronological feed: {{ oneIn(e.remedies.deepTunnelShare.median) }}.</p>
          <div class="visual"><MetricCompare :rows="rows('deepTunnelShare', pct)" :max="1" /></div>
          <p class="how"><b>How it works.</b> Every post that pays off raises the expectation for that theme (reward prediction error, a model from neuroscience), so the feed shows more of it.</p>
        </template>

        <template v-else-if="step === 'echo'">
          <div class="eyebrow">The echo</div>
          <h2>On the infinite feed, {{ per100(e.infinite.echoShareLastWeek.median) }} out of 100 opinions people met already agreed with them.</h2>
          <p class="lede">The other side almost disappears from view. With remedies it is {{ per100(e.remedies.echoShareLastWeek.median) }} out of 100: the feed shows the other camp on purpose.</p>
          <div class="visual"><MetricCompare :rows="rows('echoShareLastWeek', pct)" :max="1" /></div>
          <p class="how"><b>How it is measured.</b> Over the last 7 days, share of side-taking posts that matched the reader's own camp. 50% would be a perfectly balanced feed.</p>
        </template>

        <template v-else-if="step === 'gap'">
          <div class="eyebrow">The gap</div>
          <h2>On the infinite feed, the two camps drifted {{ times(e.infinite.campGap.median, e.remedies.campGap.median) }} further apart.</h2>
          <p class="lede">Imagine the average person of each camp: with remedies they still stand fairly close. On the infinite feed they end up at opposite ends of the map.</p>
          <div class="visual"><MetricCompare :rows="rows('campGap', f2)" :max="2" /></div>
          <p class="how"><b>Also in the model.</b> When too many friends are on the other side, people cut the farthest tie (Schelling's segregation rule). Friendship segregation ends between {{ f2(Math.min(...ALGOS.map((a) => e![a].segregation.median))) }} and {{ f2(Math.max(...ALGOS.map((a) => e![a].segregation.median))) }} in all three feeds: in this model, the feed matters more for opinions than for friendships.</p>
        </template>

        <template v-else-if="step === 'you'">
          <div class="eyebrow">Your dot</div>
          <h2>The same you, three different months.</h2>
          <p class="lede">Your profile from the 40 posts, dropped into each town. Watch how far your opinion and your tolerance move.</p>
          <div class="visual">
            <template v-for="a in ALGOS" :key="a">
              <div v-if="userPath(a)" class="bar-row" style="grid-template-columns: 170px 1fr 1fr">
                <span>{{ CITY_LABEL[a] }}</span>
                <span class="num">opinion <b>{{ f2(userPath(a)!.op0) }} → {{ f2(userPath(a)!.op1) }}</b></span>
                <span class="num">tolerance <b>{{ f1(userPath(a)!.t0) }} → {{ f1(userPath(a)!.t1) }}</b></span>
              </div>
            </template>
          </div>
          <p class="how"><b>How to read it.</b> Opinion goes from -1 (camp B) to +1 (camp A). Moving away from 0 means becoming more convinced.</p>
        </template>

        <template v-else-if="step === 'caveat'">
          <div class="eyebrow">Read this before you quote a number</div>
          <h2>A model compares mechanisms. It does not predict people.</h2>
          <p class="lede">Here the chronological feed does much better than the infinite feed. In real life, Facebook and Instagram users moved to a chronological feed for 3 months showed no measurable change in political attitudes.</p>
          <p>Both are true. Real people have friends, news and moods no model holds. The model shows which way each mechanism pushes.</p>
          <p class="how">It does not say a chronological feed reduces polarisation, nor that any feed causes depression.</p>
        </template>

        <template v-else-if="step.startsWith('card-')">
          <div class="eyebrow">In real life · {{ card(step).title }}</div>
          <h2 style="font-size: clamp(22px, 3.2vw, 28px)">{{ card(step).claim }}</h2>
          <p class="caveat" style="margin-top: 12px">{{ card(step).caveat }}</p>
          <p class="how"><b>Source.</b> <a :href="card(step).url" target="_blank" rel="noopener">{{ card(step).source }}</a></p>
        </template>

        <template v-else-if="step === 'end'">
          <div class="eyebrow">Thank you</div>
          <h2>You have seen what a feed can do in 40 posts and in 30 days.</h2>
          <p class="lede">Every number came from a model you can inspect, and every study from a public source. None of it is a diagnosis.</p>
          <HelpBlock />
        </template>
      </template>
    </StoryDeck>
  </div>
</template>
