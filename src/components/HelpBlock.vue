<script setup lang="ts">
import { HELPLINES } from '../content/realWorldCards';
</script>

<template>
  <div class="card help">
    <h3>If you're going through a hard time</h3>
    <p class="small muted" style="margin: 0">Talking to someone helps. These services are free and confidential. Check what applies in your country.</p>
    <ul class="small" style="padding-left: 18px">
      <li v-for="h in HELPLINES" :key="h.value"><a :href="h.url" target="_blank" rel="noopener">{{ h.label }}</a>: <b>{{ h.value }}</b></li>
    </ul>
  </div>
</template>
