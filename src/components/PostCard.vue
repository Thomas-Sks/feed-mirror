<script setup lang="ts">
import { computed } from 'vue';
import type { Post } from '../core/domain/types';

const props = defineProps<{ post: Post }>();
const initial = computed(() => props.post.displayName.replace(/[^A-Za-z]/g, '').slice(0, 1).toUpperCase() || '?');
// Avatar fill from the sticker palette, stable per handle.
const PALETTE = ['#dceeff', '#e9ccff', '#55db9c', '#ffd731', '#4da2ff', '#e9e9e9'];
const fill = computed(() => {
  let h = 0;
  for (const c of props.post.handle) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return PALETTE[h % PALETTE.length];
});
</script>

<template>
  <article class="post">
    <div class="who">
      <div class="avatar" :style="{ background: fill }">{{ initial }}</div>
      <div>
        <div class="name">{{ post.displayName }}</div>
        <div class="handle">{{ post.handle }}</div>
      </div>
    </div>
    <div class="text">{{ post.text }}</div>
    <div v-if="post.hashtags.length" class="tags">{{ post.hashtags.map((t) => '#' + t).join(' ') }}</div>
  </article>
</template>
