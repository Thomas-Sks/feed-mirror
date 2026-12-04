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
  <section class="hero">
    <span class="chip">Neuroscience + sociology + a platform algorithm, stitched into one mirror</span>
    <h1 style="margin-top: 16px">Your feed knows who you are in <span class="grad">40 posts</span>.<br />What about in <span class="grad">30 days</span>?</h1>
    <p class="lead">
      Nobody knows a real platform's algorithm. With what is public, what leaked and what the European Commission holds against it,
      we built a transparent mirror. Swipe 40 invented posts, see what the feed learned about you, then watch what it does to you
      and to a whole society of 700 people.
    </p>

    <div class="card help" style="max-width: 640px; margin: 22px 0">
      <h3>Before you start</h3>
      <p class="small" style="margin: 0 0 10px">
        Some posts deal with low mood and loneliness. You can skip any post. If you're going through a hard time, help is listed at the end.
      </p>
      <label class="small"><input type="checkbox" v-model="store.hideMood" /> Hide the "Mood &amp; mental health" theme</label>
    </div>

    <div class="row">
      <button class="btn primary big" :disabled="!store.loaded" @click="start">Start solo</button>
      <a class="btn big" href="#/host" style="text-decoration: none">Group mode (host a room)</a>
    </div>

    <div class="grid three" style="margin-top: 36px">
      <div class="card"><h3>1. Swipe</h3><p class="muted small">Like, skip, share (a fake button) or say "not for me". The feed learns from every reaction and from how long you stay.</p></div>
      <div class="card"><h3>2. The mirror</h3><p class="muted small">What it understood about you, when it stopped being neutral, how it narrowed on one idea and how it tilted towards your side.</p></div>
      <div class="card"><h3>3. 30 days</h3><p class="muted small">You become a white dot among 700 agents in two cities: an engagement feed and a feed with remedies. Compare the outcomes.</p></div>
    </div>
  </section>
</template>
