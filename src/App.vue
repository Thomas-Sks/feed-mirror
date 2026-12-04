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
</script>

<template>
  <div class="shell">
    <header class="topbar">
      <a class="brand" href="#/"><span class="logo"></span>Feed Mirror</a>
      <nav class="nav"><a href="#/catalog">Catalog (review)</a></nav>
    </header>
    <component :is="view" />
    <p class="footer-note">
      Feed Mirror compares mechanisms in a transparent model. It is not a copy of any real platform's algorithm, not a prediction,
      not a psychological or addiction diagnosis. All posts are original and invented. Nothing you do here is sent anywhere.
    </p>
  </div>
</template>
