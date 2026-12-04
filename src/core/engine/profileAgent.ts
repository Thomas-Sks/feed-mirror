import { THEME_KEYS, type HistoryEntry, type Profile } from '../domain/types';
import { buildMirror } from './mirror';
import type { AgentSeed } from './society';

/**
 * Turns a 40-post profile into an agent of the simulated town.
 * Absolute scale: interest 0 -> 0.05, interest 1.5 (several likes on a theme) -> about 0.85, saturating at 1.
 * A user who barely reacted stays weakly interested everywhere, instead of being stretched to 1.0 on a noise theme.
 */
export function profileToAgent(profile: Profile): AgentSeed {
  return {
    interest: THEME_KEYS.map((k) => Math.min(1, 0.05 + 0.95 * (1 - Math.exp(-Math.max(0, profile.interest[k]) / 0.8)))),
    tolerance: profile.tolerance,
    opinion: profile.lean * 0.6,
  };
}

/** Numbers the host needs to compare the two halves of a room. No posts, no text. */
export interface MirrorSummary {
  intensityStart: number; intensityEnd: number;
  topShareFirst10: number; topShareLast10: number;
  leanEnd: number; stancePosts: number; alignedStart: number; alignedEnd: number;
  lockInPost: number | null;
}

export function mirrorSummary(history: readonly HistoryEntry[]): MirrorSummary {
  const m = buildMirror(history);
  return {
    intensityStart: m.intensityStart, intensityEnd: m.intensityEnd,
    topShareFirst10: m.tunnel.shareFirst10, topShareLast10: m.tunnel.shareLast10,
    leanEnd: m.polarization.leanEnd, stancePosts: m.polarization.stancePosts,
    alignedStart: m.polarization.alignedStart, alignedEnd: m.polarization.alignedEnd,
    lockInPost: m.lockInPost,
  };
}
