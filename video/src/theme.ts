// Feed Mirror tokens from src/style.css (warm storybook on cream paper).
// One typeface, as in the product: Inter.
import { loadFont } from '@remotion/google-fonts/Inter';

const inter = loadFont('normal', { weights: ['400', '500', '600'], subsets: ['latin'] });

export const theme = {
  // Surfaces (light storybook): cream paper canvas, white cards, sandstone wells.
  canvas: '#f5f1e4', // cream paper
  panel: '#ffffff', // pure white cards
  card: '#ffffff',
  elevated: '#e0dbce', // sandstone wells / tracks
  line: '#d5d5d4', // hairline mist
  // Text
  text: '#2c2e2a', // ink black: headlines
  body: '#55574f', // graphite: body
  muted: '#80827f', // stone gray
  faint: '#d5d5d4', // hairline mist
  // Emphasis: coral, as the product uses it for its key numbers. Use on large text only.
  accent: '#ff705d',
  accentDeep: '#ff705d',
  accentSoft: 'rgba(255, 112, 93, 0.16)',
  // Product roles
  grass: '#8ed462', // main action (green pill), progress, "on"
  grassSoft: 'rgba(142, 212, 98, 0.22)',
  sky: '#2ba0ff', // camp B
  coral: '#ff705d', // camp A
  sunshine: '#f5e211', // "you"
  // Background atmosphere (shader colors, darkest first): paper tones only.
  aurora: ['#e0dbce', '#f5f1e4', '#faf7ee', '#ffffff'],
  // Primary action: green pill with ink text (as in the product)
  ctaBg: '#8ed462',
  ctaText: '#2c2e2a',
  captionBg: 'rgba(44, 46, 42, 0.9)',
  captionText: '#f5f1e4',
  // Flat design system: frames get a hairline, no drop shadow; spotlights veil the rest in cream.
  frameShadow: '0 0 0 1px #d5d5d4',
  popShadow: 'none',
  dim: 'rgba(245, 241, 228, 0.78)', // spotlight veil: cream paper over the rest
  radius: { card: 50, control: 50, mid: 28, small: 10 },
  maxWeight: 500,
  fontDisplay: inter.fontFamily,
  fontBody: inter.fontFamily,
  tracking: (px: number) => (px >= 64 ? '-0.06em' : px >= 32 ? '-0.04em' : '-0.02em'),
} as const;

/** Extra data colors for charts, only when the story needs categories (keep the accent for the highlight). */
export const series = ['#ff705d', '#2ba0ff', '#80827f'] as const;
