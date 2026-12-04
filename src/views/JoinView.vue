<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { loadCatalog, startSession, store } from '../store/session';
import { roomApi, watchRoom, type RoomState } from '../adapters/roomApi';

const code = (window.location.hash.split('/')[2] ?? '').toUpperCase();
const error = ref('');
const state = ref<RoomState | null>(null);
let stop: (() => void) | null = null;
let started = false;

onMounted(async () => {
  try {
    await loadCatalog();
    const j = await roomApi.join(code);
    store.room = { code, participantId: j.participantId, mode: j.mode, submitted: false };
    store.hideMood = j.hideMood;
    stop = watchRoom(code, (s) => {
      state.value = s;
      if (s.status === 'swiping' && !started) {
        started = true;
        startSession(j.mode);
        window.location.hash = '#/swipe';
      }
    });
  } catch {
    error.value = 'This room is closed, full or does not exist. Ask the host for a new code.';
  }
});
onBeforeUnmount(() => stop?.());
</script>

<template>
  <section class="hero" style="max-width: 520px; margin: 0 auto">
    <span class="chip">Room {{ code }}</span>
    <h1 style="margin-top: 14px; font-size: 34px">You're <span class="grad">in</span>.</h1>
    <div v-if="error" class="card help"><p style="margin: 0">{{ error }}</p></div>
    <template v-else>
      <p class="lead muted" style="font-size: 17px">Waiting for the host to start. You will swipe 40 invented posts. Do not look at your neighbor's screen: the feeds are not the same.</p>
      <div class="card help">
        <p class="small" style="margin: 0 0 6px">Some posts deal with low mood and loneliness. You can skip any post. If you're going through a hard time, help is listed at the end.</p>
        <p v-if="store.hideMood" class="small muted" style="margin: 0">The host turned that theme off for this room.</p>
      </div>
      <p class="muted small" style="margin-top: 18px" data-testid="join-count">{{ state ? state.participants + ' people in the room' : 'Connecting...' }}</p>
    </template>
  </section>
</template>
