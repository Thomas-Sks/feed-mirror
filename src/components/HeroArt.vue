<script setup lang="ts">
// Flat paper-cut illustration, drawn by hand in SVG (no AI imagery, no gradients):
// a phone feed on the left, a crowd splitting into two camps on the right.
import { createRng } from '../core/engine/rng';

const rng = createRng(7);
const people = Array.from({ length: 46 }, (_, i) => {
  const side = i % 2 === 0 ? -1 : 1;
  const spread = 0.35 + rng() * 0.65;
  return {
    x: 760 + side * (60 + spread * 300) + (rng() - 0.5) * 50,
    y: 120 + rng() * 230,
    r: 12 + rng() * 10,
    fill: spread < 0.45 ? '#e0dbce' : side < 0 ? '#2ba0ff' : '#ff705d',
  };
});
</script>

<template>
  <svg class="illustration" viewBox="0 0 1200 420" role="img" aria-label="A phone feed next to a crowd splitting into two camps">
    <!-- ground -->
    <ellipse cx="760" cy="392" rx="420" ry="18" fill="#e0dbce" />
    <!-- phone -->
    <g transform="rotate(-6 210 220)">
      <rect x="110" y="30" width="200" height="370" rx="34" fill="#2c2e2a" />
      <rect x="124" y="48" width="172" height="334" rx="24" fill="#ffffff" />
      <rect x="140" y="70" width="140" height="64" rx="16" fill="#f5f1e4" />
      <circle cx="160" cy="92" r="10" fill="#8ed462" />
      <rect x="178" y="86" width="86" height="8" rx="4" fill="#2c2e2a" />
      <rect x="152" y="110" width="112" height="8" rx="4" fill="#80827f" />
      <rect x="140" y="146" width="140" height="64" rx="16" fill="#ff705d" />
      <rect x="156" y="168" width="96" height="8" rx="4" fill="#ffffff" />
      <rect x="156" y="186" width="70" height="8" rx="4" fill="#ffffff" />
      <rect x="140" y="222" width="140" height="64" rx="16" fill="#ff705d" />
      <rect x="156" y="244" width="104" height="8" rx="4" fill="#ffffff" />
      <rect x="156" y="262" width="60" height="8" rx="4" fill="#ffffff" />
      <rect x="140" y="298" width="140" height="64" rx="16" fill="#ff705d" />
      <rect x="156" y="320" width="84" height="8" rx="4" fill="#ffffff" />
    </g>
    <!-- arrows from feed to crowd -->
    <path d="M330 200 C 400 160, 440 160, 500 190" fill="none" stroke="#2c2e2a" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 12" />
    <path d="M488 176 l14 14 l-18 6" fill="none" stroke="#2c2e2a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
    <!-- crowd -->
    <g v-for="(p, i) in people" :key="i">
      <circle :cx="p.x" :cy="p.y" :r="p.r" :fill="p.fill" stroke="#2c2e2a" stroke-width="3" />
    </g>
    <!-- the reader -->
    <circle cx="760" cy="230" r="22" fill="#f5e211" stroke="#2c2e2a" stroke-width="3" />
    <circle cx="753" cy="226" r="3" fill="#2c2e2a" /><circle cx="767" cy="226" r="3" fill="#2c2e2a" />
    <path d="M752 238 q8 6 16 0" fill="none" stroke="#2c2e2a" stroke-width="3" stroke-linecap="round" />
    <!-- labels -->
    <rect x="420" y="20" width="110" height="38" rx="19" fill="#2ba0ff" /><text x="475" y="45" text-anchor="middle" font-size="17" font-weight="500" fill="#fff" font-family="Inter Variable, Inter, sans-serif">camp B</text>
    <rect x="990" y="20" width="110" height="38" rx="19" fill="#ff705d" /><text x="1045" y="45" text-anchor="middle" font-size="17" font-weight="500" fill="#fff" font-family="Inter Variable, Inter, sans-serif">camp A</text>
  </svg>
</template>
