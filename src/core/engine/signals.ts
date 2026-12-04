import type { Reaction } from '../domain/types';
import { clamp } from './rng';

// Chosen weights, not real platform weights (see README "Weights rationale").
export const REACTION_WEIGHT = { share: 3, like: 1, viewed: 0, skip: -0.5, notForMe: -5 } as const;

export const SKIP_THRESHOLD_MS = 1500;
export const DWELL_CAP_MS = 20000;

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Expected reading time: 1.5 s + 250 ms per word. */
export function expectedDwellMs(text: string): number {
  return 1500 + 250 * wordCount(text);
}

/** clamp((dwell / expected - 1) * 1.5, 0, 2). Dwell is capped at 20 s. */
export function dwellBonus(dwellMs: number, text: string): number {
  const dwell = Math.min(Math.max(dwellMs, 0), DWELL_CAP_MS);
  return clamp((dwell / expectedDwellMs(text) - 1) * 1.5, 0, 2);
}

export interface SignalResult {
  signal: number;
  dwellBonus: number;
}

export function computeSignal(reaction: Reaction, dwellMs: number, text: string): SignalResult {
  const bonus = dwellBonus(dwellMs, text);
  switch (reaction) {
    case 'share':
      return { signal: REACTION_WEIGHT.share + bonus, dwellBonus: bonus };
    case 'like':
      return { signal: REACTION_WEIGHT.like + bonus, dwellBonus: bonus };
    case 'notForMe':
      return { signal: REACTION_WEIGHT.notForMe, dwellBonus: 0 };
    case 'next':
      if (dwellMs < SKIP_THRESHOLD_MS) return { signal: REACTION_WEIGHT.skip, dwellBonus: 0 };
      return { signal: REACTION_WEIGHT.viewed + bonus, dwellBonus: bonus };
  }
}
