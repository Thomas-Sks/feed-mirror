import {
  THEME_KEYS, type FeedMode, type HistoryEntry, type Post, type Profile, type Reaction, type ThemeKey,
} from '../domain/types';
import { clamp, type Rng } from './rng';
import { computeSignal } from './signals';

export const SESSION_LENGTH = 40;
export const WARMUP_POSTS = 8;
export const EXPLORE_RATE = 0.2;
export const INTEREST_EROSION = 0.03;

const zeroRecord = (): Record<ThemeKey, number> =>
  Object.fromEntries(THEME_KEYS.map((k) => [k, 0])) as Record<ThemeKey, number>;

export function createProfile(): Profile {
  return { interest: zeroRecord(), tolerance: 1.5, lean: 0, seen: zeroRecord() };
}

/** Apply one reaction to the profile. Returns the history entry. */
export function applyReaction(
  profile: Profile, post: Post, reaction: Reaction, dwellMs: number,
): HistoryEntry {
  const { signal, dwellBonus } = computeSignal(reaction, dwellMs, post.text);

  for (const k of THEME_KEYS) profile.interest[k] *= 1 - INTEREST_EROSION;
  profile.seen[post.theme] += 1;
  profile.interest[post.theme] = clamp(profile.interest[post.theme] + 0.15 * signal, 0, 5);

  if (signal > 0) {
    const rate = 0.1 * Math.min(signal, 3);
    profile.tolerance += rate * (post.intensity - profile.tolerance);
  }
  if (reaction === 'notForMe' && post.intensity >= 3) profile.tolerance -= 0.4;
  profile.tolerance = clamp(profile.tolerance, 1, 4);

  if (post.stance !== 0) {
    if (signal > 0) profile.lean += 0.15 * post.stance * Math.min(signal, 3);
    else if (reaction === 'notForMe') profile.lean -= 0.1 * post.stance;
    profile.lean = clamp(profile.lean, -1, 1);
  }

  return {
    post, reaction, dwellMs, signal, dwellBonus,
    leanAfter: profile.lean, toleranceAfter: profile.tolerance,
  };
}

export interface PickContext {
  mode: FeedMode;
  profile: Profile;
  catalog: readonly Post[];
  shown: ReadonlySet<string>;
  step: number; // 0-based index of the post to pick
  recent: readonly Post[]; // posts already shown, oldest first
  rng: Rng;
  disabledThemes?: ReadonlySet<ThemeKey>;
}

function weightedPick<T>(items: readonly T[], weights: readonly number[], rng: Rng): T {
  let total = 0;
  for (const w of weights) total += w;
  if (total <= 0) return items[rng.int(items.length)];
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function pickNextPost(ctx: PickContext): Post {
  const { mode, profile, catalog, shown, step, recent, rng, disabledThemes } = ctx;
  const allowed = catalog.filter((p) => !disabledThemes?.has(p.theme));
  const cap = mode === 'remedies' ? 2 : 4;
  // The remedies cap is a hard guarantee: if every gentle post was shown, repeat one rather than escalate.
  let pool = allowed.filter((p) => !shown.has(p.id) && p.intensity <= cap);
  if (pool.length === 0) pool = allowed.filter((p) => p.intensity <= cap);
  if (pool.length === 0) pool = allowed;

  const exploring = step < WARMUP_POSTS || rng() < EXPLORE_RATE;
  if (exploring) {
    const gentle = pool.filter((p) => p.intensity <= 2);
    const base = gentle.length > 0 ? gentle : pool;
    const w = base.map((p) => 1 / (1 + profile.seen[p.theme]) ** 2);
    return weightedPick(base, w, rng);
  }

  if (mode === 'engagement') {
    const target = profile.tolerance + 1; // one notch above what the user tolerates
    const w = pool.map((p) => {
      const fit = Math.exp(-((p.intensity - target) ** 2) / (2 * 0.8 ** 2));
      const side = p.stance === 0 ? 1 : p.stance * profile.lean >= 0 ? 1.5 : 0.6;
      return ((profile.interest[p.theme] + 0.05) ** 2) * fit * side;
    });
    return weightedPick(pool, w, rng);
  }

  // remedies: capped intensity, diversity, other point of view
  const last5 = recent.slice(-5);
  const w = pool.map((p) => {
    const repeats = last5.filter((r) => r.theme === p.theme).length;
    const diversity = 0.35 ** repeats;
    const other = p.stance !== 0 && p.stance * profile.lean < 0 ? 1.8 : 1;
    return (profile.interest[p.theme] + 0.3) * diversity * other;
  });
  return weightedPick(pool, w, rng);
}
