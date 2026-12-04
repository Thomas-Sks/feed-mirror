<script setup lang="ts">
// Compares one metric across feeds: a labelled bar per feed, with the seed range.
defineProps<{ rows: { label: string; value: number; text: string; range?: string; color?: string }[]; max: number }>();
</script>

<template>
  <div>
    <div v-for="r in rows" :key="r.label" class="bar-row" style="grid-template-columns: 170px 1fr 90px">
      <span>{{ r.label }}</span>
      <div class="bar" style="height: 14px"><div :style="{ width: Math.max(1.5, (r.value / max) * 100) + '%', background: r.color ?? 'var(--ink)' }"></div></div>
      <span class="val"><b style="font-size: 18px; color: var(--ink)">{{ r.text }}</b><br v-if="r.range" /><span v-if="r.range" class="tiny muted">{{ r.range }}</span></span>
    </div>
  </div>
</template>
