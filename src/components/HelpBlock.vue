<script setup lang="ts">
import { HELPLINES } from '../content/realWorldCards';
</script>

<template>
  <div class="note">
    <b>If you're going through a hard time</b>
    <p class="small" style="margin: 4px 0 0">Talking to someone helps. These services are free and confidential.</p>
    <ul class="help-list">
      <li v-for="h in HELPLINES" :key="h.value">{{ h.label }}: <a :href="h.url" target="_blank" rel="noopener"><b>{{ h.value }}</b></a></li>
    </ul>
  </div>
</template>
