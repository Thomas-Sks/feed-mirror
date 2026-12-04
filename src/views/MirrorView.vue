<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import StoryDeck from '../components/StoryDeck.vue';
import CurveChart from '../components/CurveChart.vue';
import HelpBlock from '../components/HelpBlock.vue';
import { sessionRef, store } from '../store/session';
import { roomApi, watchRoom, type RoomState } from '../adapters/roomApi';
import { checkFeed, feedCheckAvailable, toSmallDataUrl } from '../adapters/screenshots';
import { buildMirror } from '../core/engine/mirror';
import { THEME_LABEL } from '../content/themes';
import type { ThemeKey } from '../core/domain/types';

if (!sessionRef.value || sessionRef.value.history.length === 0) window.location.hash = '#/';
const m = computed(() => (sessionRef.value ? buildMirror(sessionRef.value.history) : null));
const top = computed(() => (m.value ? m.value.learned.slice(0, 6) : []));
// The mirror must not invent a story: these flags drive which sentence each slide may say.
// Which feed produced this mirror. In group mode it stays unknown until the host reveals it,
// so no sentence may give it away before the debrief.
const feedKind = computed<'engagement' | 'remedies' | 'unknown'>(() => {
  const s = sessionRef.value;
  if (s && 'mode' in s) return s.mode;
  return myMode.value ?? 'unknown';
});
const remedies = computed(() => feedKind.value === 'remedies');
const learnedNothing = computed(() => !top.value.length || top.value[0].score < 0.05); // every reaction was a skip or "next"
const narrowed = computed(() => !learnedNothing.value && m.value !== null && Math.min(...m.value.diversityCurve.slice(8)) < 0.65);
const pct = (x: number): string => `${Math.round(x * 100)}%`;
const LEVEL = ['', 'gentle', 'warm', 'heated', 'intense'];
const levelName = (v: number): string => LEVEL[Math.max(1, Math.min(4, Math.round(v)))];

const steps = computed(() => {
  const s = ['learned', 'lockin', 'narrowing', 'tunnel', 'sides'];
  if (m.value?.lowMood.lingeredHigh || m.value?.lowMood.seenHigh) s.push('lowmood');
  s.push('check', 'next');
  return s;
});
const index = ref(0);

const sideName = computed(() => {
  const l = m.value?.polarization.leanEnd ?? 0;
  return l > 0.05 ? 'Camp A' : l < -0.05 ? 'Camp B' : null;
});
const leanPos = computed(() => (((m.value?.polarization.leanEnd ?? 0) + 1) / 2) * 100);
const lingered = computed(() => top.value.filter((t) => t.lingeredWithoutLike));

// "Does this look like your real feed?": simple version (no AI)
const checked = ref<string[]>([]);
const similarity = computed(() => (top.value.length ? checked.value.length / top.value.length : 0));

// Strong version: screenshots, only if the server has a key. Images are discarded after the call.
const visionOn = ref(false);
const visionBusy = ref(false);
const visionError = ref('');
const visionThemes = ref<Record<string, number> | null>(null);
async function onFiles(e: Event): Promise<void> {
  const input = e.target as HTMLInputElement;
  const files = [...(input.files ?? [])].slice(0, 5);
  input.value = '';
  if (!files.length) return;
  visionBusy.value = true; visionError.value = ''; visionThemes.value = null;
  try {
    let images: string[] = await Promise.all(files.map((f) => toSmallDataUrl(f)));
    visionThemes.value = await checkFeed(images);
    images = [];
  } catch {
    visionError.value = 'The analysis did not work this time. Use the checkboxes instead.';
  } finally {
    visionBusy.value = false;
  }
}
const visionMatch = computed(() => {
  if (!visionThemes.value) return null;
  const real = Object.entries(visionThemes.value).sort((a, b) => b[1] - a[1]).map(([k]) => k as ThemeKey).slice(0, 6);
  const hits = top.value.map((t) => t.theme).filter((k) => real.includes(k));
  return { real, hits, share: top.value.length ? hits.length / top.value.length : 0 };
});

// Group mode: wait for the host, then learn which half you were in.
const roomState = ref<RoomState | null>(null);
const myMode = ref<'engagement' | 'remedies' | null>(null);
let stopWatch: (() => void) | null = null;
onMounted(async () => {
  visionOn.value = await feedCheckAvailable();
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
</script>

<template>
  <div v-if="m && top.length">
    <StoryDeck title="Your mirror" v-model="index" :steps="steps" :finish-label="store.room ? undefined : 'Simulate 30 days'" :finish-href="store.room ? undefined : '#/simulation'">
      <template #default="{ step }">
        <!-- 1 -->
        <template v-if="step === 'learned'">
          <div class="eyebrow">What it understood</div>
          <template v-if="learnedNothing">
            <h2>You gave the feed almost nothing to learn from.</h2>
            <p class="lede">You skipped every post quickly, so no theme stands out. A real feed keeps testing you anyway: the next slides show what it did.</p>
          </template>
          <template v-else>
            <h2>The feed thinks you are into {{ THEME_LABEL[top[0].theme] }}<template v-if="top[1] && top[1].score > 0.2"> and {{ THEME_LABEL[top[1].theme] }}</template>.</h2>
            <p class="lede">You never told it anything. It inferred this from what you liked, what you skipped and how long you stayed on each post.</p>
          </template>
          <div class="visual">
            <div v-for="t in top" :key="t.theme" class="bar-row">
              <span>{{ THEME_LABEL[t.theme] }}</span>
              <div class="bar"><div :style="{ width: Math.max(2, t.score * 100) + '%' }"></div></div>
              <span class="val"><span v-if="t.lingeredWithoutLike" class="tag warn">watched</span><template v-else>{{ pct(t.score) }}</template></span>
            </div>
          </div>
          <p class="how">
            <b>How to read it.</b> Each bar is the interest the feed now gives a theme, relative to your strongest one (100%).
            <template v-if="lingered.length"> "Watched" means you stayed on these posts without liking them: the feed counted that too.</template>
          </p>
        </template>

        <!-- 2 -->
        <template v-else-if="step === 'lockin'">
          <div class="eyebrow">The tipping point</div>
          <h2 v-if="remedies && !m.lockInPost">Your feed stayed calm: it never goes above warm posts.</h2>
          <h2 v-else-if="m.lockInPost && learnedNothing">Even without a single like, your feed got more intense from post {{ m.lockInPost }}.</h2>
          <h2 v-else-if="m.lockInPost">By post {{ m.lockInPost }}, your feed was no longer neutral.</h2>
          <h2 v-else>Your feed never fully tipped.</h2>
          <p class="lede">
            The posts went from <b>{{ m.intensityStart.toFixed(1) }}</b> ({{ levelName(m.intensityStart) }}) to
            <b>{{ m.intensityEnd.toFixed(1) }}</b> ({{ levelName(m.intensityEnd) }}) on a 1-to-4 intensity scale.
          </p>
          <div class="visual">
            <CurveChart :series="m.intensityCurve" :min="1" :max="4" color="#ff705d" :marker="m.lockInPost" :marker-label="m.lockInPost ? `post ${m.lockInPost}: no longer neutral` : ''"
              :y-ticks="[{ value: 1, label: '1 gentle' }, { value: 2, label: '2 warm' }, { value: 3, label: '3 heated' }, { value: 4, label: '4 intense' }]" />
          </div>
          <p class="how"><b>How to read it.</b> The line is the average intensity of the last 8 posts you were shown. The first 8 posts are deliberately gentle and varied.
            <template v-if="remedies">After that, this feed caps intensity at 2 (warm) and keeps mixing themes.</template>
            <template v-else-if="feedKind === 'engagement'">After that, the feed serves one notch above what you tolerate, even when you give it nothing: escalation is its default.</template>
            <template v-else>After that, the feed picks each post from your reactions. Which rule it used is revealed at the end.</template></p>
        </template>

        <!-- 3 -->
        <template v-else-if="step === 'narrowing'">
          <div class="eyebrow">Variety</div>
          <h2 v-if="narrowed">Your feed got narrower as it learned.</h2>
          <h2 v-else>Your feed stayed varied.</h2>
          <p class="lede">The same few themes come back more often once the feed has a theory about you.</p>
          <div class="visual">
            <CurveChart :series="m.diversityCurve.map((v) => v * 100)" :min="0" :max="100" color="#2ba0ff" :marker="m.lockInPost" :marker-label="m.lockInPost ? `post ${m.lockInPost}` : ''"
              :y-ticks="[{ value: 0, label: 'one theme' }, { value: 50, label: '50%' }, { value: 100, label: 'all different' }]" />
          </div>
          <p class="how"><b>How to read it.</b> 100% means the last 8 posts all came from different themes. The lower the line, the more the same themes repeat.</p>
        </template>

        <!-- 4 -->
        <template v-else-if="step === 'tunnel'">
          <div class="eyebrow">The tunnel</div>
          <!-- The headline uses the same numbers as the figures below: first 10 vs last 10 posts. -->
          <h2 v-if="m.tunnel.shareLast10 >= 0.5">By the end, {{ Math.round(m.tunnel.shareLast10 * 10) }} of your last 10 posts were about {{ THEME_LABEL[m.tunnel.topTheme] }}.</h2>
          <h2 v-else-if="m.tunnel.narrowing > 0.05">{{ THEME_LABEL[m.tunnel.topTheme] }} took more and more room in your feed.</h2>
          <h2 v-else>No single idea took over your feed.</h2>
          <p class="lede">Share of your feed taken by your top theme, {{ THEME_LABEL[m.tunnel.topTheme] }}.</p>
          <div class="visual bigpair">
            <div><div class="label">first 10 posts</div><div class="fig num">{{ pct(m.tunnel.shareFirst10) }}</div></div>
            <div class="arrow">→</div>
            <div><div class="label">last 10 posts</div><div class="fig num" :class="{ bad: m.tunnel.narrowing > 0.2 }">{{ pct(m.tunnel.shareLast10) }}</div></div>
          </div>
          <p class="how"><b>Why it matters.</b> A tunnel is how a curiosity becomes a worldview: every post on the same idea makes the next one more likely.</p>
        </template>

        <!-- 5 -->
        <template v-else-if="step === 'sides'">
          <div class="eyebrow">Taking sides</div>
          <template v-if="m.polarization.stancePosts >= 4 && sideName">
            <h2 v-if="remedies">The feed learned you lean towards {{ sideName }}, and showed you the other side on purpose.</h2>
            <h2 v-else-if="m.polarization.alignedEnd > m.polarization.alignedStart">The feed learned you lean towards {{ sideName }}, and fed it.</h2>
            <h2 v-else>The feed learned you lean towards {{ sideName }}.</h2>
            <p class="lede">Of the {{ m.polarization.stancePosts }} posts that took a side on a divisive topic, this is how many agreed with you.</p>
            <div class="visual bigpair">
              <div><div class="label">first half</div><div class="fig num">{{ pct(m.polarization.alignedStart) }}</div></div>
              <div class="arrow">→</div>
              <div><div class="label">second half</div><div class="fig num" :class="{ bad: m.polarization.alignedEnd > m.polarization.alignedStart + 0.15 }">{{ pct(m.polarization.alignedEnd) }}</div></div>
            </div>
            <div class="lean-wrap"><div class="lean"><span></span><span></span><span></span></div><i :style="{ left: leanPos + '%' }"></i></div>
            <div class="row tiny muted" style="justify-content: space-between"><span>Camp B</span><span>your position</span><span>Camp A</span></div>
          </template>
          <template v-else>
            <h2>You did not pick a side, so the feed had nothing to reinforce.</h2>
            <p class="lede">Only {{ m.polarization.stancePosts }} posts took a side on a divisive topic (politics, climate, money, news, dating, love, faith, distrust), and you did not lean either way. Try again and react to them: the feed will start choosing for you.</p>
          </template>
          <p class="how"><b>How to read it.</b> Camps A and B are invented sides. The feed does not know what is true; it only learns which side keeps you scrolling.</p>
        </template>

        <!-- 6 -->
        <template v-else-if="step === 'lowmood'">
          <div class="slide-center"></div>
          <div class="eyebrow">Low mood</div>
          <h2 v-if="m.lowMood.lingeredHigh">The algorithm noticed you lingered on sad posts, so it showed you more of them.</h2>
          <h2 v-else>{{ m.lowMood.seenCount === 1 ? 'One post' : `${m.lowMood.seenCount} posts` }} you saw dealt with low mood.</h2>
          <p class="lede" v-if="m.lowMood.lingeredHigh">That says something about the feed, not about you.</p>
          <p class="lede" v-else>The feed did not keep pushing them. If they stayed with you anyway, help is here.</p>
          <HelpBlock />
        </template>

        <!-- 7 -->
        <template v-else-if="step === 'check'">
          <div class="eyebrow">Optional</div>
          <h2>Does this look like your real feed?</h2>
          <p class="lede">Tick the themes you really see in your own feed.</p>
          <div class="row visual" style="margin-bottom: auto">
            <label v-for="t in top" :key="t.theme" class="pill-check"><input type="checkbox" :value="t.theme" v-model="checked" /> {{ THEME_LABEL[t.theme] }}</label>
          </div>
          <p class="how">Resemblance: <b class="num">{{ pct(similarity) }}</b> of the predicted themes. A rough check, not a measurement.</p>
          <div v-if="visionOn" data-testid="vision" style="margin-top: 12px">
            <hr class="rule" />
            <h3>Or compare with 3 to 5 screenshots</h3>
            <p class="small muted">An AI reads only the topics. The images are discarded right after: nothing is stored.</p>
            <input type="file" accept="image/*" multiple :disabled="visionBusy" @change="onFiles" />
            <p v-if="visionBusy" class="small muted">Reading the topics</p>
            <p v-if="visionError" class="small">{{ visionError }}</p>
            <p v-if="visionMatch" class="small">Your real feed: <b>{{ visionMatch.real.map((k) => THEME_LABEL[k]).join(', ') || 'no topic recognised' }}</b>. The mirror predicted {{ visionMatch.hits.length }} of them.</p>
          </div>
        </template>

        <!-- 8 -->
        <template v-else-if="step === 'next'">
          <template v-if="store.room">
            <div class="eyebrow">Room {{ store.room.code }}</div>
            <div class="slide-center"></div>
            <template v-if="!myMode">
              <h2 data-testid="room-wait">Look up: the rest happens on the big screen.</h2>
              <p class="lede">Your profile was sent to the room as numbers only. When everyone is done, the host shows what your room becomes in 30 days.</p>
            </template>
            <template v-else>
              <h2 data-testid="room-wait">You had the {{ myMode === 'engagement' ? 'engagement feed' : 'feed with remedies' }}.</h2>
              <p class="lede">Half of the room got the other one without knowing it. Compare your mirror with your neighbor's.</p>
            </template>
            <HelpBlock />
          </template>
          <template v-else>
            <div class="slide-center"></div>
            <div class="eyebrow">Next</div>
            <h2>Now, what does this feed do to you in 30 days?</h2>
            <p class="lede">Your profile becomes one person in a simulated society of 700. Each day, every person scrolls their feed, reacts, adjusts their opinions and sometimes cuts ties with friends from the other side.</p>
          </template>
        </template>
      </template>
    </StoryDeck>
  </div>
</template>
