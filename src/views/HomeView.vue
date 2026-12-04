<script setup lang="ts">
import { onMounted } from 'vue';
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
    <div class="hero-band">
      <div class="eyebrow">A neuroscience model, two sociology models and a platform algorithm, stitched into one mirror</div>
      <h1>Your feed knows who you are in 40 posts. What about in 30 days?</h1>
      <p class="lede">
        Nobody knows a real platform's algorithm. With what is public, what leaked and what the European Commission holds against it,
        we built a transparent one. Scroll 40 invented posts, see what it learned about you, then watch what it does to you and to a
        society of 700 people over a month.
      </p>
      <div class="sticker" style="right: 6%; top: 14%; background: var(--color-ember); color: #fff; transform: rotate(8deg)">40<small>posts</small></div>
      <div class="sticker" style="right: 15%; top: 42%; background: var(--color-sunburst); transform: rotate(-6deg)">30<small>days</small></div>
      <div class="sticker" style="right: 5%; bottom: 14%; background: var(--color-mint-pop); transform: rotate(4deg)">700<small>people</small></div>
    </div>

    <div class="choices">
      <button class="choice solo" :disabled="!store.loaded" data-testid="start-solo" @click="start">
        <h3>On your own</h3>
        <span class="small muted">About 8 minutes. Scroll, see your mirror, run the 30-day simulation.</span>
        <span class="go">Start →</span>
      </button>
      <a class="choice group" href="#/host">
        <h3>With a group</h3>
        <span class="small muted">For a class or a workshop. Project a QR code; everyone joins on their phone.</span>
        <span class="go">Host a room →</span>
      </a>
    </div>

    <div class="note" style="margin-top: 16px">
      <p style="margin: 0 0 8px">Some posts deal with low mood and loneliness. You can skip any post. If you're going through a hard time, help is listed at the end.</p>
      <label class="check"><input type="checkbox" v-model="store.hideMood" /> Hide the "Mood &amp; mental health" theme</label>
    </div>

    <ol class="steps-list">
      <li><b>1</b><strong>Scroll</strong><span class="small muted">Like, skip, share (a fake button) or say "not for me". The feed learns from each reaction and from how long you stay.</span></li>
      <li><b>2</b><strong>The mirror</strong><span class="small muted">What it understood, when it stopped being neutral, how it narrowed on one idea and took your side.</span></li>
      <li><b>3</b><strong>Thirty days</strong><span class="small muted">You become one person among 700. Compare an infinite feed with a feed that has remedies.</span></li>
    </ol>
  </section>
</template>
