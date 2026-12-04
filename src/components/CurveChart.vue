<script setup lang="ts">
// Line chart with real axes, readable ticks and an annotated marker.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps<{
  series: number[]; min: number; max: number; color?: string;
  marker?: number | null; markerLabel?: string;
  yTicks: { value: number; label: string }[]; xLabel?: string;
}>();
// The viewBox follows the screen width, so 12px text stays 12px on a phone.
const narrow = ref(window.innerWidth < 600);
const onResize = (): void => { narrow.value = window.innerWidth < 600; };
onMounted(() => window.addEventListener('resize', onResize));
onBeforeUnmount(() => window.removeEventListener('resize', onResize));
const Wr = computed(() => (narrow.value ? 340 : 680));
const H = 250, R = 12, T = 18, B = 34;
const Lr = computed(() => (narrow.value ? 70 : 92));
const x = (i: number): number => Lr.value + (i / Math.max(1, props.series.length - 1)) * (Wr.value - Lr.value - R);
const y = (v: number): number => T + (1 - (v - props.min) / (props.max - props.min)) * (H - T - B);
const line = computed(() => props.series.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' '));
const area = computed(() => `${Lr.value},${H - B} ${line.value} ${x(props.series.length - 1)},${H - B}`);
const mx = computed(() => (props.marker ? x(props.marker - 1) : null));
const color = computed(() => props.color ?? '#5c4ade');
// Marker label: flips to the left of the line when it would overflow the chart.
const labelW = computed(() => (props.markerLabel?.length ?? 0) * 6.6 + 14);
const labelX = computed(() => (mx.value === null ? 0 : mx.value + 6 + labelW.value > Wr.value - R ? mx.value - 6 - labelW.value : mx.value + 6));
</script>

<template>
  <svg :viewBox="`0 0 ${Wr} ${H}`" width="100%" role="img" style="display: block; font-family: var(--font-ui)">
    <g v-for="t in yTicks" :key="t.value">
      <line :x1="Lr" :x2="Wr - R" :y1="y(t.value)" :y2="y(t.value)" stroke="#e9e9e9" />
      <text :x="Lr - 8" :y="y(t.value) + 4" text-anchor="end" font-size="12" fill="#4a4a4a">{{ t.label }}</text>
    </g>
    <polygon :points="area" :fill="color" fill-opacity="0.12" />
    <polyline :points="line" fill="none" :stroke="color" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" />
    <g v-if="mx !== null">
      <line :x1="mx" :x2="mx" :y1="T" :y2="H - B" stroke="#000" stroke-dasharray="4 4" />
      <rect :x="labelX" :y="T" :width="labelW" height="22" rx="11" fill="#ffd731" stroke="#000" />
      <text :x="labelX + 7" :y="T + 15" font-size="12" font-weight="700" fill="#000">{{ markerLabel }}</text>
    </g>
    <text :x="Lr" :y="H - 10" font-size="12" fill="#4a4a4a">post 1</text>
    <text :x="Wr - R" :y="H - 10" font-size="12" fill="#4a4a4a" text-anchor="end">post {{ series.length }}</text>
    <text v-if="xLabel" :x="(Lr + Wr - R) / 2" :y="H - 10" font-size="12" fill="#4a4a4a" text-anchor="middle">{{ xLabel }}</text>
  </svg>
</template>
