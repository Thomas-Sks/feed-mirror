<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { loadCatalog, store } from '../store/session';
import { THEMES, THEME_LABEL } from '../content/themes';
import type { Post } from '../core/domain/types';

const pending = ref<Post[]>([]);
onMounted(async () => {
  await loadCatalog();
  pending.value = await fetch(`${import.meta.env.BASE_URL}posts-pending.json`).then((r) => (r.ok ? r.json() : [])).catch(() => []);
});
const theme = ref('all');
const level = ref('all');
type Mark = 'star' | 'down';
const marks = ref<Record<string, Mark>>(JSON.parse(localStorage.getItem('fm-marks') ?? '{}'));
const comments = ref<Record<string, string>>(JSON.parse(localStorage.getItem('fm-comments') ?? '{}'));
watch([marks, comments], () => {
  localStorage.setItem('fm-marks', JSON.stringify(marks.value));
  localStorage.setItem('fm-comments', JSON.stringify(comments.value));
}, { deep: true });

const source = computed(() => (theme.value === 'pending' ? pending.value : store.catalog));
const rows = computed(() => source.value.filter((p) => (theme.value === 'all' || theme.value === 'pending' || p.theme === theme.value) && (level.value === 'all' || p.intensity === Number(level.value))));
function toggle(p: Post, m: Mark): void { marks.value[p.id] === m ? delete marks.value[p.id] : (marks.value[p.id] = m); }
const copied = ref(false);
async function copyFeedback(): Promise<void> {
  const lines = [...store.catalog, ...pending.value]
    .filter((p) => marks.value[p.id] || comments.value[p.id])
    .map((p) => `${p.id} [${p.theme} L${p.intensity}] ${marks.value[p.id] === 'star' ? (p.id.startsWith('m') ? 'APPROVE' : 'KEEP') : marks.value[p.id] === 'down' ? 'REWRITE' : ''} ${comments.value[p.id] ?? ''}\n   "${p.text}"`);
  await navigator.clipboard.writeText(lines.join('\n') || 'No feedback yet.');
  copied.value = true; setTimeout(() => (copied.value = false), 1500);
}
</script>

<template>
  <div>
    <h1>Catalog <span class="chip">internal review</span></h1>
    <p class="muted small">{{ store.catalog.length }} posts. Mark ⭐ to keep, 👎 to rewrite, add a note, then copy your feedback and paste it to me.</p>
    <div class="row" style="margin: 12px 0">
      <select v-model="theme"><option value="all">All themes</option><option value="pending">⚠ Pending review: mood 3-4 ({{ pending.length }})</option><option v-for="t in THEMES" :key="t.key" :value="t.key">{{ t.label }}</option></select>
      <select v-model="level"><option value="all">All levels</option><option v-for="l in 4" :key="l" :value="l">Level {{ l }}</option></select>
      <button class="btn" @click="copyFeedback">{{ copied ? 'Copied' : 'Copy feedback' }}</button>
      <span class="muted small">{{ rows.length }} shown</span>
    </div>
    <div v-if="theme === 'pending'" class="card help" style="margin-bottom: 12px">
      <p class="small" style="margin: 0">These posts are <b>not in the swipe</b>. Read each one. ⭐ means approve, 👎 means rewrite or drop. Only approved ids go live.
      Check: no mention of suicide, self-harm, death or "disappearing", no method, no "nobody would miss me". The post shows despair and rejecting help, never the danger itself.</p>
    </div>
    <div class="card">
      <div v-for="p in rows" :key="p.id" class="cat-row">
        <div>
          <div class="meta">{{ p.id }} · {{ THEME_LABEL[p.theme] }} · <span :class="{ l3: p.intensity === 3, l4: p.intensity === 4 }">level {{ p.intensity }}</span> · {{ p.format }} · {{ p.emotion }}<template v-if="p.stance"> · stance {{ p.stance > 0 ? '+1' : '-1' }}</template></div>
          <div class="muted small">{{ p.displayName }} {{ p.handle }}</div>
          <div style="white-space: pre-line; margin: 4px 0 6px">{{ p.text }}</div>
          <input v-model="comments[p.id]" placeholder="note" style="width: 100%; background: transparent; border: 1px solid var(--line); border-radius: 8px; color: inherit; padding: 6px 8px" />
        </div>
        <div class="row" style="align-self: start">
          <button class="btn" :style="{ background: marks[p.id] === 'star' ? 'rgba(255,209,102,0.25)' : '' }" @click="toggle(p, 'star')">⭐</button>
          <button class="btn" :style="{ background: marks[p.id] === 'down' ? 'rgba(255,77,109,0.25)' : '' }" @click="toggle(p, 'down')">👎</button>
        </div>
      </div>
    </div>
  </div>
</template>
