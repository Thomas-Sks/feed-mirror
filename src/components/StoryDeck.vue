<script setup lang="ts">
// One finding at a time: a centred slide, Back / Next, arrow keys, progress segments.
import { onBeforeUnmount, onMounted } from 'vue';

const props = defineProps<{ steps: string[]; finishLabel?: string; finishHref?: string; title?: string }>();
const index = defineModel<number>({ default: 0 });
const emit = defineEmits<{ finish: [] }>();

const go = (i: number): void => { index.value = Math.max(0, Math.min(props.steps.length - 1, i)); window.scrollTo({ top: 0, behavior: 'smooth' }); };
const next = (): void => { if (index.value < props.steps.length - 1) go(index.value + 1); else emit('finish'); };
const back = (): void => go(index.value - 1);
function onKey(e: KeyboardEvent): void {
  if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
  if (e.key === 'ArrowRight') next();
  if (e.key === 'ArrowLeft') back();
}
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>

<template>
  <div class="deck">
    <div class="deck-head">
      <span v-if="title" class="deck-title">{{ title }}</span>
      <div class="segments" role="tablist">
        <button v-for="(s, i) in steps" :key="s" :class="{ on: i <= index }" :aria-label="`Step ${i + 1}`" @click="go(i)"></button>
      </div>
      <span class="count num">{{ index + 1 }} / {{ steps.length }}</span>
    </div>
    <Transition name="fade" mode="out-in">
      <section :key="steps[index]" class="slide" :data-step="steps[index]">
        <slot :step="steps[index]" />
      </section>
    </Transition>
    <div class="deck-nav">
      <button class="btn ghost" :disabled="index === 0" data-testid="back" @click="back">← Back</button>
      <span class="spacer"></span>
      <a v-if="index === steps.length - 1 && finishHref" class="btn primary" :href="finishHref" data-testid="finish">{{ finishLabel ?? 'Continue' }} →</a>
      <button v-else-if="index < steps.length - 1 || finishLabel" class="btn primary" data-testid="next" @click="next">
        {{ index === steps.length - 1 ? finishLabel : 'Next' }} →
      </button>
    </div>
  </div>
</template>
