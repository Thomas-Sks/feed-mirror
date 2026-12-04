<script setup lang="ts">
import { onMounted } from 'vue';
import HeroArt from '../components/HeroArt.vue';
import { loadCatalog, startSession, store } from '../store/session';

onMounted(loadCatalog);
function start(): void {
  store.room = null;
  startSession();
  window.location.hash = '#/swipe';
}
</script>

<template>
  <section>
    <div class="hero">
      <div class="eyebrow">A neuroscience model, two sociology models and a platform algorithm, stitched into one mirror</div>
      <h1>Your feed knows who you are in 40 posts. What about in 30 days?</h1>
      <p class="lede">
        Nobody knows a real platform's algorithm. With what is public, what leaked and what the European Commission holds against it,
        we built a transparent one. Scroll 40 invented posts, see what it learned about you, then watch what it does to you and to a
        society of 700 people over a month.
      </p>
      <div class="actions">
        <button class="btn primary big" :disabled="!store.loaded" data-testid="start-solo" @click="start">Start on your own</button>
        <a class="btn big" href="#/host">Host a group</a>
      </div>
    </div>

    <HeroArt />

    <div class="section-title"><h2>Two ways to use it</h2></div>
    <div class="choices">
      <button class="choice" :disabled="!store.loaded" @click="start">
        <h3>On your own</h3>
        <span class="muted">About 8 minutes. Scroll, see your mirror, run the 30-day simulation.</span>
        <span class="go">Start</span>
      </button>
      <a class="choice secondary" href="#/host">
        <h3>With a group</h3>
        <span class="muted">For a class or a workshop. Project a QR code; everyone joins on their phone. Half the room gets a different feed.</span>
        <span class="go">Host a room</span>
      </a>
    </div>

    <div class="note" style="margin-top: 20px">
      <p style="margin: 0 0 10px">Some posts deal with low mood and loneliness. You can skip any post. If you're going through a hard time, help is listed at the end.</p>
      <label class="check"><input type="checkbox" v-model="store.hideMood" /> Hide the "Mood &amp; mental health" theme</label>
    </div>

    <ol class="steps-list">
      <li><b>1</b><strong>Scroll</strong><span class="small muted">Like, skip, share (a fake button) or say "not for me". The feed learns from each reaction and from how long you stay.</span></li>
      <li><b>2</b><strong>The mirror</strong><span class="small muted">What it understood, when it stopped being neutral, how it narrowed on one idea and took your side.</span></li>
      <li><b>3</b><strong>Thirty days</strong><span class="small muted">You become one person among 700. Compare an infinite feed with a feed that has remedies.</span></li>
    </ol>
  </section>
</template>
