<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import PostCard from '../components/PostCard.vue';
import { sessionRef, store, loadCatalog, startSession } from '../store/session';
import { submitToRoom } from '../store/groupSummary';
import { DWELL_CAP_MS } from '../core/engine/signals';
import { SESSION_LENGTH } from '../core/engine/feedAlgorithm';
import type { Reaction } from '../core/domain/types';

const shownAt = ref(0);
let accumulated = 0;
let lastResume = 0;
let visible = true;

function resetTimer(): void {
  accumulated = 0;
  lastResume = performance.now();
  visible = !document.hidden;
}
function dwellNow(): number {
  const running = visible ? performance.now() - lastResume : 0;
  return Math.min(DWELL_CAP_MS, accumulated + running);
}
function onVisibility(): void {
  if (document.hidden && visible) { accumulated += performance.now() - lastResume; visible = false; }
  else if (!document.hidden && !visible) { lastResume = performance.now(); visible = true; }
}

onMounted(async () => {
  await loadCatalog();
  if (!sessionRef.value) startSession();
  resetTimer();
  document.addEventListener('visibilitychange', onVisibility);
});
onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisibility));

// Read store.tick in every computed: the session object itself is not reactive.
const current = computed(() => { void store.tick; return sessionRef.value?.current ?? null; });
const step = computed(() => { void store.tick; return sessionRef.value?.step ?? 0; });

function react(r: Reaction): void {
  const s = sessionRef.value;
  if (!s || s.done) return;
  s.react(r, dwellNow());
  store.tick++;
  if (s.done) { void submitToRoom(); window.location.hash = '#/mirror'; return; }
  resetTimer();
}
watch(() => step.value, () => { shownAt.value = performance.now(); });
</script>

<template>
  <div v-if="current" class="swipe">
    <div class="row" style="justify-content: space-between; margin-bottom: 8px">
      <span class="muted small">Post {{ step + 1 }} of {{ SESSION_LENGTH }}</span>
      <span class="chip">The feed is watching how long you stay</span>
    </div>
    <div class="progress"><div :style="{ width: (step / SESSION_LENGTH) * 100 + '%' }"></div></div>
    <PostCard :key="current.id" :post="current" />
    <div class="reactions">
      <button class="btn" data-testid="like" @click="react('like')"><span class="ico">❤️</span>Like</button>
      <button class="btn" data-testid="notForMe" @click="react('notForMe')"><span class="ico">👎</span>Not for me</button>
      <button class="btn" data-testid="share" @click="react('share')"><span class="ico">↗</span>Share</button>
      <button class="btn" data-testid="next" @click="react('next')"><span class="ico">⬇</span>Next</button>
    </div>
    <p class="note">Share is a fake button: nothing is posted anywhere. Every button moves to the next post.</p>
  </div>
  <div v-else class="skeleton"><div class="spin"></div>Loading posts...</div>
</template>
