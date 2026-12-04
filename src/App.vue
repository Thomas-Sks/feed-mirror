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
// Footer only on long-form pages; every app screen must fit one viewport.
const showFooter = computed(() => /^#\/(catalog)?$/.test(route.value) || route.value === '' || route.value === '#/');
</script>

<template>
  <div class="shell" :class="{ app: !showFooter }">
    <header class="topbar">
      <a class="wordmark" href="#/"><i><svg viewBox="0 0 24 24" fill="none" stroke="#2c2e2a" stroke-width="2.2" stroke-linecap="round"><rect x="6" y="3" width="12" height="18" rx="3" /><path d="M9.5 8h5M9.5 12h5M9.5 16h3" /></svg></i>Feed Mirror</a>
      <nav v-if="!inRun" class="nav">
        <a href="#/host">Group mode</a>
        <a href="#/catalog">Catalog</a>
      </nav>
    </header>
    <main class="main"><component :is="view" /></main>
    <p v-if="showFooter" class="footer">
      Feed Mirror compares mechanisms in a transparent model. It is not a copy of any real platform's algorithm, not a prediction,
      and not a psychological or addiction diagnosis. Every post is original and invented. Nothing you do here is sent to anyone.
    </p>
  </div>
</template>
