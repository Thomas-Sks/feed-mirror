<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { loadCatalog, startRemoteSession, store } from '../store/session';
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
    store.room = { code, participantId: j.participantId };
    store.hideMood = j.hideMood;
    stop = watchRoom(code, (s) => {
      state.value = s;
      if (s.status === 'swiping' && !started) {
        started = true;
        startRemoteSession(code, j.participantId)
          .then(() => { window.location.hash = '#/swipe'; })
          .catch(() => { started = false; error.value = 'Could not start your feed. Check the connection and reload.'; });
      }
    });
  } catch {
    error.value = 'This room is closed, full or does not exist. Ask the host for the code on the screen.';
  }
});
onBeforeUnmount(() => stop?.());
</script>

<template>
  <section style="max-width: 520px; margin: 0 auto">
    <div class="eyebrow">Room {{ code }}</div>
    <div v-if="error" class="note">{{ error }}</div>
    <template v-else>
      <h1 style="font-size: 40px">You're in.</h1>
      <p class="lede" style="margin-top: 14px">Wait for the host to start. You will scroll 40 invented posts. Don't look at your neighbor's screen: your feeds are not the same.</p>
      <div class="note" style="margin-top: 20px">
        <p style="margin: 0">Some posts deal with low mood and loneliness. You can skip any post. If you're going through a hard time, help is listed at the end.</p>
        <p v-if="store.hideMood" class="small muted" style="margin: 8px 0 0">The host turned that theme off for this room.</p>
      </div>
      <p class="small muted" style="margin-top: 24px" data-testid="join-count">{{ state ? `${state.participants} ${state.participants === 1 ? 'person' : 'people'} in the room` : 'Connecting' }}</p>
    </template>
  </section>
</template>
