<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import PostCard from '../components/PostCard.vue';
import { sessionRef, store, loadCatalog, startSession } from '../store/session';
import { DWELL_CAP_MS } from '../core/engine/signals';
import { SESSION_LENGTH } from '../core/engine/feedAlgorithm';
import type { Reaction } from '../core/domain/types';

// Dwell time: paused while the tab is hidden, capped at 20 s.
let accumulated = 0;
let lastResume = 0;
let visible = true;
function resetTimer(): void { accumulated = 0; lastResume = performance.now(); visible = !document.hidden; }
function dwellNow(): number { return Math.min(DWELL_CAP_MS, accumulated + (visible ? performance.now() - lastResume : 0)); }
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

// The session object is not reactive: every computed reads store.tick.
const current = computed(() => { void store.tick; return sessionRef.value?.current ?? null; });
const step = computed(() => { void store.tick; return sessionRef.value?.step ?? 0; });

const sending = ref(false);
const failed = ref(false);
async function react(r: Reaction): Promise<void> {
  const s = sessionRef.value;
  if (!s || s.done || sending.value) return;
  sending.value = true;
  failed.value = false;
  try {
    await s.react(r, dwellNow()); // group mode: a round trip to the server, which picks the next post
  } catch {
    failed.value = true; // keep the same post; the participant can tap again
    return;
  } finally {
    sending.value = false;
  }
  store.tick++;
  if (s.done) { window.location.hash = '#/mirror'; return; }
  resetTimer();
}
</script>

<template>
  <div v-if="current" class="swipe">
    <div class="swipe-head"><span class="num">{{ step + 1 }} of {{ SESSION_LENGTH }}</span><span>The feed is measuring how long you stay</span></div>
    <div class="track"><div :style="{ width: (step / SESSION_LENGTH) * 100 + '%' }"></div></div>
    <PostCard :key="current.id" :post="current" />
    <div class="reactions">
      <button class="btn like" data-testid="like" @click="react('like')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>Like
      </button>
      <button class="btn nope" data-testid="notForMe" @click="react('notForMe')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8" /><path d="M6.5 17.5l11-11" /></svg>Not for me
      </button>
      <button class="btn share" data-testid="share" @click="react('share')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></svg>Share
      </button>
      <button class="btn next" data-testid="next" @click="react('next')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg>Next
      </button>
    </div>
    <p v-if="failed" class="swipe-note" role="alert">Connection lost. Tap again to continue.</p>
    <p class="swipe-note">Share is a fake button: nothing is posted. Every button moves to the next post.</p>
  </div>
  <div v-else class="loading"><div class="spin"></div>Loading posts</div>
</template>
