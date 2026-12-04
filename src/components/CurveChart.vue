<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ series: number[]; min: number; max: number; color: string; marker?: number | null; label: string }>();
const W = 480;
const H = 120;
const pts = computed(() =>
  props.series
    .map((v, i) => {
      const x = (i / Math.max(1, props.series.length - 1)) * W;
      const y = H - ((v - props.min) / (props.max - props.min)) * (H - 10) - 5;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' '),
);
const markerX = computed(() => (props.marker ? ((props.marker - 1) / Math.max(1, props.series.length - 1)) * W : null));
</script>

<template>
  <div>
    <div class="small muted" style="margin-bottom: 4px">{{ label }}</div>
    <svg :viewBox="`0 0 ${W} ${H}`" width="100%" preserveAspectRatio="none" style="display: block">
      <line v-for="g in 3" :key="g" x1="0" :x2="W" :y1="(g * H) / 4" :y2="(g * H) / 4" stroke="rgba(255,255,255,0.06)" />
      <polyline :points="pts" fill="none" :stroke="color" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
      <line v-if="markerX !== null" :x1="markerX" :x2="markerX" y1="0" :y2="H" stroke="#ffd166" stroke-dasharray="4 4" vector-effect="non-scaling-stroke" />
    </svg>
  </div>
</template>
