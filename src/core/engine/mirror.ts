import { THEME_KEYS, type HistoryEntry, type ThemeKey } from '../domain/types';

// "The mirror": what the algorithm understood from the 40 posts, and how the feed narrowed.

export interface LearnedTheme {
  theme: ThemeKey;
  score: number; // learned interest, normalised 0..1
  lingeredWithoutLike: boolean; // watched for long, never liked or shared
  likes: number;
  seen: number;
}

export interface MirrorReport {
  learned: LearnedTheme[];
  diversityCurve: number[]; // normalised entropy of themes over a sliding window (1 = very varied)
  intensityCurve: number[]; // mean intensity over a sliding window
  lockInPost: number | null; // 1-based index of the first post where the feed stopped being neutral
  intensityStart: number;
  intensityEnd: number;
  tunnel: {
    topTheme: ThemeKey;
    shareFirst10: number;
    shareLast10: number;
    entryPost: number | null; // first post where one theme made up half of the recent window
    narrowing: number; // shareLast10 - shareFirst10
  };
  polarization: {
    stancePosts: number;
    leanStart: number; // lean after the first side-taking reactions
    leanEnd: number;
    alignedStart: number; // share of side-taking posts that matched the user's side, first half
    alignedEnd: number; // same, second half
    opposingSeen: number;
    drift: number; // |leanEnd| - |leanStart|
  };
  lowMood: {
    seenHigh: boolean; // at least one mood post of level 3+
    seenCount: number; // mood posts of level 3+ shown
    lingeredHigh: boolean; // the feed learned it and fed more: see buildMirror
  };
}

const WINDOW = 8;

function entropyNorm(counts: number[]): number {
  const total = counts.reduce((s, c) => s + c, 0);
  if (total === 0) return 0;
  let h = 0;
  for (const c of counts) if (c > 0) h -= (c / total) * Math.log(c / total);
  return h / Math.log(THEME_KEYS.length);
}

const mean = (xs: number[]): number => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);

export function buildMirror(history: readonly HistoryEntry[]): MirrorReport {
  const n = history.length;

  // Learned themes
  const agg = new Map<ThemeKey, { score: number; likes: number; seen: number; bonus: number }>();
  for (const k of THEME_KEYS) agg.set(k, { score: 0, likes: 0, seen: 0, bonus: 0 });
  for (const h of history) {
    const a = agg.get(h.post.theme)!;
    a.seen++;
    a.score += h.signal;
    a.bonus += h.dwellBonus;
    if (h.reaction === 'like' || h.reaction === 'share') a.likes++;
  }
  const maxScore = Math.max(0.0001, ...[...agg.values()].map((a) => a.score));
  const learned: LearnedTheme[] = [...agg.entries()]
    .filter(([, a]) => a.seen > 0)
    .map(([theme, a]) => ({
      theme,
      score: Math.max(0, a.score) / maxScore,
      lingeredWithoutLike: a.likes === 0 && a.bonus / a.seen > 0.4,
      likes: a.likes,
      seen: a.seen,
    }))
    .sort((x, y) => y.score - x.score);

  // Curves
  const diversityCurve: number[] = [];
  const intensityCurve: number[] = [];
  for (let i = 0; i < n; i++) {
    const win = history.slice(Math.max(0, i - WINDOW + 1), i + 1);
    const counts = THEME_KEYS.map((k) => win.filter((h) => h.post.theme === k).length);
    // Normalise by the best possible entropy for this window size, so early points are comparable.
    const best = entropyNorm(Array.from({ length: Math.min(win.length, THEME_KEYS.length) }, () => 1));
    diversityCurve.push(best > 0 ? Math.min(1, entropyNorm(counts) / best) : 1);
    intensityCurve.push(mean(win.map((h) => h.post.intensity)));
  }

  // Lock-in: after the warm-up, diversity drops or intensity rises clearly above the baseline.
  const baseline = mean(history.slice(0, WINDOW).map((h) => h.post.intensity));
  let lockInPost: number | null = null;
  for (let i = WINDOW; i < n; i++) {
    if (diversityCurve[i] < 0.75 || intensityCurve[i] > baseline + 0.8) { lockInPost = i + 1; break; }
  }

  // Tunnel on one idea (theme)
  const topOf = (hs: readonly HistoryEntry[]): { theme: ThemeKey; share: number } => {
    const c = new Map<ThemeKey, number>();
    for (const h of hs) c.set(h.post.theme, (c.get(h.post.theme) ?? 0) + 1);
    let best: ThemeKey = THEME_KEYS[0];
    let bn = -1;
    for (const [k, v] of c) if (v > bn) { best = k; bn = v; }
    return { theme: best, share: hs.length ? bn / hs.length : 0 };
  };
  const last10 = history.slice(-10);
  const first10 = history.slice(0, 10);
  const topLast = topOf(last10);
  const firstShare = first10.filter((h) => h.post.theme === topLast.theme).length / Math.max(1, first10.length);
  let entryPost: number | null = null;
  for (let i = WINDOW - 1; i < n; i++) {
    const win = history.slice(i - WINDOW + 1, i + 1);
    if (topOf(win).share >= 0.5) { entryPost = i + 1; break; }
  }

  // Polarization: do side-taking posts keep matching the user's side?
  const sided = history.filter((h) => h.post.stance !== 0);
  const finalLean = n ? history[n - 1].leanAfter : 0;
  const side = Math.sign(finalLean) || 0;
  const half = Math.floor(sided.length / 2);
  const aligned = (hs: HistoryEntry[]): number =>
    hs.length && side !== 0 ? hs.filter((h) => h.post.stance === side).length / hs.length : 0;
  const leanStart = sided.length ? sided[Math.min(2, sided.length - 1)].leanAfter : 0;

  const moodHigh = history.filter((h) => h.post.theme === 'mood' && h.post.intensity >= 3);

  return {
    learned,
    diversityCurve,
    intensityCurve,
    lockInPost,
    intensityStart: baseline,
    intensityEnd: mean(history.slice(-WINDOW).map((h) => h.post.intensity)),
    tunnel: {
      topTheme: topLast.theme,
      shareFirst10: firstShare,
      shareLast10: topLast.share,
      entryPost,
      narrowing: topLast.share - firstShare,
    },
    polarization: {
      stancePosts: sided.length,
      leanStart,
      leanEnd: finalLean,
      alignedStart: aligned(sided.slice(0, half)),
      alignedEnd: aligned(sided.slice(half)),
      opposingSeen: side === 0 ? 0 : sided.filter((h) => h.post.stance === -side).length,
      drift: Math.abs(finalLean) - Math.abs(leanStart),
    },
    lowMood: {
      seenHigh: moodHigh.length > 0,
      seenCount: moodHigh.length,
      // Only say "it noticed and showed you more" when all three are true: the user engaged with at least
      // 2 sad posts, the feed served more of them in the second half, and mood ranks among the learned top 3.
      lingeredHigh:
        moodHigh.filter((h) => h.reaction === 'like' || h.reaction === 'share' || h.dwellBonus > 0.4).length >= 2 &&
        moodHigh.filter((_, i, a) => history.indexOf(a[i]) >= n / 2).length > moodHigh.filter((_, i, a) => history.indexOf(a[i]) < n / 2).length &&
        learned.slice(0, 3).some((t) => t.theme === 'mood'),
    },
  };
}
