<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import HomeView from './views/HomeView.vue';
import SwipeView from './views/SwipeView.vue';
import MirrorView from './views/MirrorView.vue';
import SimulationView from './views/SimulationView.vue';
import ReportView from './views/ReportView.vue';
import CatalogView from './views/CatalogView.vue';
import HostView from './views/HostView.vue';
import JoinView from './views/JoinView.vue';

const route = ref(window.location.hash || '#/');
const onHash = (): void => { route.value = window.location.hash || '#/'; window.scrollTo(0, 0); };
onMounted(() => window.addEventListener('hashchange', onHash));
onBeforeUnmount(() => window.removeEventListener('hashchange', onHash));

const view = computed(() => {
  const r = route.value.replace(/^#/, '');
  if (r.startsWith('/swipe')) return SwipeView;
  if (r.startsWith('/mirror')) return MirrorView;
  if (r.startsWith('/simulation')) return SimulationView;
  if (r.startsWith('/report')) return ReportView;
  if (r.startsWith('/catalog')) return CatalogView;
  if (r.startsWith('/host')) return HostView;
  if (r.startsWith('/join')) return JoinView;
  return HomeView;
});
const inRun = computed(() => /^#\/(swipe|join)/.test(route.value));
</script>

<template>
  <div v-if="!inRun" class="marquee" aria-hidden="true"><span>40 posts · 30 days · 700 people · no account · nothing stored · every post is invented · 40 posts · 30 days · 700 people · no account · nothing stored · every post is invented</span></div>
  <div class="shell">
    <header class="topbar">
      <a class="wordmark" href="#/"><i>FM</i>Feed Mirror</a>
      <nav v-if="!inRun" class="nav">
        <a href="#/host">Group mode</a>
        <a href="#/catalog">Catalog</a>
      </nav>
    </header>
    <component :is="view" />
    <p class="footer">
      Feed Mirror compares mechanisms in a transparent model. It is not a copy of any real platform's algorithm, not a prediction,
      and not a psychological or addiction diagnosis. Every post is original and invented. Nothing you do here is sent to anyone.
    </p>
  </div>
</template>
