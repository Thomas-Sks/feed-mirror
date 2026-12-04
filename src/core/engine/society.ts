import { IS_POLARIZING, THEME_COUNT, THEME_KEYS, type FeedAlgo } from '../domain/types';
import { clamp, createRng } from './rng';

// Simulated society: agents with interests, reward-prediction-error learning (Schultz),
// bounded-confidence opinion dynamics (Deffuant) and Schelling-style tie cutting.
// Comparative and conditional on the assumptions below. Not a prediction.

export const N_AGENTS = 700;
export const N_DAYS = 30;
export const N_FRIENDS = 8;
/** Minimum |opinion| to count as belonging to a camp (Schelling and Coleman). */
export const CAMP_MIN = 0.3;
/** An agent is "sensitive" (for the low-mood exposure metric) when its initial mood interest is at least this. */
export const SENSITIVE_MOOD_INTEREST = 0.7;
export const MOOD_INDEX = THEME_KEYS.indexOf('mood');

export interface AgentSeed {
  interest: number[]; // length THEME_COUNT, 0..1
  tolerance: number;
  opinion: number;
}

export interface SimParams {
  muPull: number; // opinion pull towards content, per engaged post
  muBoomerang: number; // push away from aggressive opposing content
  anchor: number; // daily pull back to the starting conviction
  friendPull: number; // daily bounded-confidence step towards a friend
  confidence: number; // bounded-confidence radius
  habituation: number; // tolerance growth when reacting above tolerance
  toleranceRecovery: number; // daily return to the original tolerance
  schellingThreshold: number; // share of other-camp friends that triggers a cut
}

export const DEFAULT_PARAMS: SimParams = {
  muPull: 0.011,
  muBoomerang: 0.004,
  anchor: 0.1,
  friendPull: 0.05,
  confidence: 0.8,
  habituation: 0.05,
  toleranceRecovery: 0.1,
  schellingThreshold: 0.4,
};

export interface SimConfig {
  seed: number;
  algo: FeedAlgo;
  nAgents?: number;
  days?: number;
  injected?: AgentSeed[]; // real users (solo: one; group: many), appended after generated agents
  params?: Partial<SimParams>;
}

export interface DayStats {
  extremeShare: number;
  meanTolerance: number;
  postsPerDay: number;
  segregation: number;
  cuts: number;
  themeEntropy: number;
  lowMoodShare: number;
}

export interface SimResult {
  algo: FeedAlgo;
  nAgents: number;
  firstInjected: number; // index of first injected agent, or -1
  days: DayStats[]; // index 0 = day 1
  opinionByDay: Float32Array[]; // [day 0..days], length nAgents
  toleranceByDay: Float32Array[];
  cutsByDay: Int32Array[]; // pairs [a, b, a, b...] of agents whose tie was cut that day
  final: FinalMetrics;
  friendsFinal: Int32Array; // nAgents * N_FRIENDS
}

export interface FinalMetrics {
  extremeShare: number;
  meanTolerance: number;
  postsPerDay: number;
  segregation: number; // Coleman homophily index, 0..1
  themeEntropy: number; // 0..1
  polarization: {
    meanAbsOpinion: number;
    campAShare: number; // opinion > 0.6
    campBShare: number; // opinion < -0.6
    moderateShare: number; // |opinion| < 0.2
    campGap: number; // mean opinion of the positive side minus mean of the negative side (0..2)
  };
  tunnel: {
    topThemeShareDay1: number;
    topThemeShareLastWeek: number;
    echoShareDay1: number; // share of side-taking posts from the agent's own camp
    echoShareLastWeek: number;
    deepTunnelShare: number; // agents with a single theme above 40% of the last week
  };
  lowMood: {
    meanShare: number; // share of the feed made of mood posts of level 3+
    sensitiveShare: number; // same, for agents with a high initial mood interest
    sensitiveReachedHalf: number; // share of sensitive agents whose feed reached 50% low-mood
    medianPostsToHalf: number | null;
    sensitiveCount: number;
  };
}

const sigmoid = (x: number): number => 1 / (1 + Math.exp(-x));
const sign = (x: number): number => (x > 0 ? 1 : x < 0 ? -1 : 0);

function entropyNorm(counts: ArrayLike<number>): number {
  let total = 0;
  for (let i = 0; i < counts.length; i++) total += counts[i];
  if (total === 0) return 0;
  let h = 0;
  for (let i = 0; i < counts.length; i++) {
    if (counts[i] > 0) {
      const p = counts[i] / total;
      h -= p * Math.log(p);
    }
  }
  return h / Math.log(counts.length);
}

export function runSimulation(config: SimConfig): SimResult {
  const rng = createRng(config.seed);
  const P: SimParams = { ...DEFAULT_PARAMS, ...config.params };
  const days = config.days ?? N_DAYS;
  const base = config.nAgents ?? N_AGENTS;
  const injected = config.injected ?? [];
  const N = base + injected.length;
  const T = THEME_COUNT;
  const algo = config.algo;

  const interest = new Float32Array(N * T);
  const expect = new Float32Array(N * T);
  const opinion = new Float32Array(N);
  const opinion0 = new Float32Array(N);
  const tol = new Float32Array(N);
  const tol0 = new Float32Array(N);
  const friends = new Int32Array(N * N_FRIENDS);
  const sensitive = new Uint8Array(N);

  const seedAgent = (a: number, s: AgentSeed | null): void => {
    for (let t = 0; t < T; t++) {
      const v = s ? s.interest[t] : rng() ** 1.5;
      interest[a * T + t] = v;
      expect[a * T + t] = v * 0.6;
    }
    if (!s && rng() < 0.15) interest[a * T + MOOD_INDEX] = 0.7 + 0.3 * rng();
    opinion0[a] = opinion[a] = s ? s.opinion : clamp(rng.normal(0, 0.3), -1, 1);
    tol0[a] = tol[a] = s ? s.tolerance : clamp(rng.normal(2.0, 0.45), 1, 3.5);
    sensitive[a] = interest[a * T + MOOD_INDEX] >= SENSITIVE_MOOD_INTEREST ? 1 : 0;
  };
  for (let a = 0; a < base; a++) seedAgent(a, null);
  for (let i = 0; i < injected.length; i++) seedAgent(base + i, injected[i]);

  // Friends: random at the start, so any segregation comes from the simulation itself.
  for (let a = 0; a < N; a++) {
    for (let k = 0; k < N_FRIENDS; k++) {
      let f = rng.int(N);
      if (f === a) f = (a + 1) % N;
      friends[a * N_FRIENDS + k] = f;
    }
  }

  const dayStats: DayStats[] = [];
  const opinionByDay: Float32Array[] = [Float32Array.from(opinion)];
  const toleranceByDay: Float32Array[] = [Float32Array.from(tol)];
  const cutsByDay: Int32Array[] = [];

  const themeCounts = new Uint32Array(N * T); // all days
  const day1Counts = new Uint16Array(N * T);
  const weekCounts = new Uint16Array(N * T); // last 7 days
  const day1Side = new Uint16Array(N * 2); // [stanceTotal, ownCamp]
  const weekSide = new Uint16Array(N * 2);
  const served = new Uint32Array(N);
  const lowMoodServed = new Uint32Array(N);
  const moodEma = new Float32Array(N);
  const postsToHalf = new Int32Array(N).fill(-1);
  let postsTotal = 0;

  const cum = new Float32Array(T);
  const beta = algo === 'infinite' ? 7 : algo === 'remedies' ? 1.5 : 0.5;
  const sessionCap = algo === 'infinite' ? 60 : 15;

  for (let day = 1; day <= days; day++) {
    let cuts = 0;
    const cutList: number[] = [];
    let dayPosts = 0;
    let dayLowMood = 0;

    for (let a = 0; a < N; a++) {
      // Theme weights for this agent today.
      let acc = 0;
      for (let t = 0; t < T; t++) {
        acc += Math.exp(beta * interest[a * T + t]);
        cum[t] = acc;
      }
      let lastEngaged = 0; // bitmask of the last 10 posts
      let k = 0;
      for (; k < sessionCap; k++) {
        // 1. the feed picks a theme
        let theme: number;
        if (algo === 'remedies' && rng() < 0.4) theme = rng.int(T);
        else {
          const r = rng() * acc;
          theme = 0;
          while (theme < T - 1 && cum[theme] < r) theme++;
        }
        // 2. level and stance chosen by the feed
        const o = opinion[a];
        let level: number;
        if (algo === 'infinite') level = Math.round(tol[a] + 0.5 + rng());
        else if (algo === 'remedies') level = Math.round(tol[a] + (rng() - 0.5));
        else level = Math.round(tol[a] - 0.5 + (rng() - 0.5));
        level = algo === 'remedies' ? clamp(level, 1, 2) : clamp(level, 1, 4);

        let stance = 0;
        if (IS_POLARIZING[theme]) {
          const own = sign(o) || (rng() < 0.5 ? 1 : -1);
          if (algo === 'infinite') stance = rng() < 0.85 ? own : -own;
          else if (algo === 'remedies') stance = rng() < 0.3 ? -own : own;
          else {
            const f = friends[a * N_FRIENDS + rng.int(N_FRIENDS)];
            stance = sign(opinion[f]) || own;
          }
        }

        // 3. engagement: sigmoid of interest + stretch appeal + outrage bonus
        const idx = a * T + theme;
        const gap = level - tol[a];
        let appeal = 0;
        if (gap > 0) appeal = gap <= 1.5 ? 0.15 * gap : -0.35 * (gap - 1.5);
        else if (gap < -1) appeal = 0.05 * (gap + 1);
        const outrage = level >= 3 ? 0.12 : 0;
        const p = clamp(sigmoid(5 * (interest[idx] - 0.45)) + appeal + outrage, 0.02, 0.98);
        const engaged = rng() < p;

        // 4. reward prediction error drives interest (Schultz)
        const delta = (engaged ? 1 : 0) - expect[idx];
        expect[idx] += 0.15 * delta;
        interest[idx] = clamp(interest[idx] + 0.01 * delta, 0, 1);

        // 5. consequences
        if (engaged) {
          if (level > tol[a]) tol[a] = Math.min(4, tol[a] + P.habituation * (level - tol[a]));
          if (stance !== 0) {
            const target = 0.85 * stance;
            const diff = target - o;
            let o2 = o;
            if (stance * o < 0 && level >= 3) o2 = o - P.muBoomerang * diff * (1 - o * o); // boomerang
            else if (Math.abs(diff) < 1.2) o2 = o + P.muPull * diff * (1 - o * o); // diminishing returns
            opinion[a] = clamp(o2, -1, 1);
          }
        }

        // 6. bookkeeping
        themeCounts[idx]++;
        if (day === 1) day1Counts[idx]++;
        if (day > days - 7) weekCounts[idx]++;
        if (stance !== 0) {
          const own = sign(o) === stance ? 1 : 0;
          if (day === 1) { day1Side[a * 2]++; day1Side[a * 2 + 1] += own; }
          if (day > days - 7) { weekSide[a * 2]++; weekSide[a * 2 + 1] += own; }
        }
        served[a]++;
        const isLow = theme === MOOD_INDEX && level >= 3;
        if (isLow) { lowMoodServed[a]++; dayLowMood++; }
        moodEma[a] = moodEma[a] * 0.9 + (isLow ? 0.1 : 0);
        if (postsToHalf[a] < 0 && moodEma[a] >= 0.5) postsToHalf[a] = served[a];
        dayPosts++;

        // 7. infinite scroll keeps going while it hooks
        lastEngaged = ((lastEngaged << 1) | (engaged ? 1 : 0)) & 1023;
        if (algo === 'infinite' && k >= 9 && lastEngaged === 0) { k++; break; }
      }
      postsTotal += k;
    }

    // Daily: anchoring, tolerance recovery, bounded-confidence friend step.
    for (let a = 0; a < N; a++) {
      opinion[a] += P.anchor * (opinion0[a] - opinion[a]);
      tol[a] += P.toleranceRecovery * (tol0[a] - tol[a]);
      const f = friends[a * N_FRIENDS + rng.int(N_FRIENDS)];
      const d = opinion[f] - opinion[a];
      if (Math.abs(d) < P.confidence) opinion[a] += P.friendPull * d * (1 - Math.abs(opinion[a]));
    }

    // Schelling: too many friends from the other camp, cut the farthest tie.
    for (let a = 0; a < N; a++) {
      const o = opinion[a];
      if (Math.abs(o) < CAMP_MIN) continue;
      let other = 0;
      let counted = 0;
      let far = -1;
      let farDist = -1;
      for (let k = 0; k < N_FRIENDS; k++) {
        const f = friends[a * N_FRIENDS + k];
        const of = opinion[f];
        if (Math.abs(of) < CAMP_MIN) continue;
        counted++;
        if (sign(of) !== sign(o)) {
          other++;
          const d = Math.abs(of - o);
          if (d > farDist) { farDist = d; far = k; }
        }
      }
      if (counted >= 3 && far >= 0 && other / counted > P.schellingThreshold) {
        const old = friends[a * N_FRIENDS + far];
        let repl = -1;
        for (let tries = 0; tries < 25; tries++) {
          const c = rng.int(N);
          if (c !== a && sign(opinion[c]) === sign(o)) { repl = c; break; }
        }
        if (repl >= 0) {
          friends[a * N_FRIENDS + far] = repl;
          cuts++;
          if (cutList.length < 4000) cutList.push(a, old);
        }
      }
    }

    // Day metrics
    let extreme = 0;
    let tsum = 0;
    for (let a = 0; a < N; a++) {
      if (Math.abs(opinion[a]) > 0.6) extreme++;
      tsum += tol[a];
    }
    const dayTheme = new Uint32Array(T);
    for (let a = 0; a < N; a++) for (let t = 0; t < T; t++) dayTheme[t] += themeCounts[a * T + t];
    dayStats.push({
      extremeShare: extreme / N,
      meanTolerance: tsum / N,
      postsPerDay: dayPosts / N,
      segregation: coleman(opinion, friends, N),
      cuts,
      themeEntropy: entropyNorm(dayTheme),
      lowMoodShare: dayPosts > 0 ? dayLowMood / dayPosts : 0,
    });
    opinionByDay.push(Float32Array.from(opinion));
    toleranceByDay.push(Float32Array.from(tol));
    cutsByDay.push(Int32Array.from(cutList));
  }

  // Final metrics
  const last = dayStats[dayStats.length - 1];
  let sumAbs = 0, aN = 0, bN = 0, mod = 0;
  for (let a = 0; a < N; a++) {
    const o = opinion[a];
    sumAbs += Math.abs(o);
    if (o > 0.6) aN++;
    if (o < -0.6) bN++;
    if (Math.abs(o) < 0.2) mod++;
  }
  const posAll: number[] = [];
  const negAll: number[] = [];
  for (let a = 0; a < N; a++) (opinion[a] > 0 ? posAll : negAll).push(opinion[a]);
  const mean = (xs: number[]): number => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);

  const topShare = (counts: Uint16Array, a: number): number => {
    let tot = 0, mx = 0;
    for (let t = 0; t < T; t++) { const c = counts[a * T + t]; tot += c; if (c > mx) mx = c; }
    return tot > 0 ? mx / tot : 0;
  };
  let t1 = 0, tw = 0, deep = 0, e1 = 0, ew = 0, e1n = 0, ewn = 0;
  for (let a = 0; a < N; a++) {
    t1 += topShare(day1Counts, a);
    const w = topShare(weekCounts, a);
    tw += w;
    if (w > 0.4) deep++;
    if (day1Side[a * 2] > 0) { e1 += day1Side[a * 2 + 1] / day1Side[a * 2]; e1n++; }
    if (weekSide[a * 2] > 0) { ew += weekSide[a * 2 + 1] / weekSide[a * 2]; ewn++; }
  }

  let lmAll = 0, lmSens = 0, sensN = 0, reached = 0;
  const toHalf: number[] = [];
  for (let a = 0; a < N; a++) {
    const share = served[a] > 0 ? lowMoodServed[a] / served[a] : 0;
    lmAll += share;
    if (sensitive[a]) {
      sensN++;
      lmSens += share;
      if (postsToHalf[a] >= 0) { reached++; toHalf.push(postsToHalf[a]); }
    }
  }
  toHalf.sort((x, y) => x - y);

  const final: FinalMetrics = {
    extremeShare: last.extremeShare,
    meanTolerance: last.meanTolerance,
    postsPerDay: postsTotal / (N * days),
    segregation: last.segregation,
    themeEntropy: entropyNorm(
      Uint32Array.from({ length: T }, (_, t) => {
        let s = 0;
        for (let a = 0; a < N; a++) s += themeCounts[a * T + t];
        return s;
      }),
    ),
    polarization: {
      meanAbsOpinion: sumAbs / N,
      campAShare: aN / N,
      campBShare: bN / N,
      moderateShare: mod / N,
      campGap: mean(posAll) - mean(negAll), // whole population, not only the extremes
    },
    tunnel: {
      topThemeShareDay1: t1 / N,
      topThemeShareLastWeek: tw / N,
      echoShareDay1: e1n ? e1 / e1n : 0,
      echoShareLastWeek: ewn ? ew / ewn : 0,
      deepTunnelShare: deep / N,
    },
    lowMood: {
      meanShare: lmAll / N,
      sensitiveShare: sensN ? lmSens / sensN : 0,
      sensitiveReachedHalf: sensN ? reached / sensN : 0,
      medianPostsToHalf: toHalf.length ? toHalf[Math.floor(toHalf.length / 2)] : null,
      sensitiveCount: sensN,
    },
  };

  return {
    algo, nAgents: N, firstInjected: injected.length ? base : -1,
    days: dayStats, opinionByDay, toleranceByDay, cutsByDay, final, friendsFinal: friends,
  };
}

/** Coleman homophily index over friendships between agents with a clear camp. */
export function coleman(opinion: Float32Array, friends: Int32Array, N: number): number {
  let same = 0, total = 0, pos = 0, neg = 0;
  for (let a = 0; a < N; a++) {
    if (Math.abs(opinion[a]) < CAMP_MIN) continue;
    if (opinion[a] > 0) pos++; else neg++;
    for (let k = 0; k < N_FRIENDS; k++) {
      const f = friends[a * N_FRIENDS + k];
      if (Math.abs(opinion[f]) < CAMP_MIN) continue;
      total++;
      if (sign(opinion[f]) === sign(opinion[a])) same++;
    }
  }
  if (total === 0 || pos + neg === 0) return 0;
  const pA = pos / (pos + neg);
  const expected = pA * pA + (1 - pA) * (1 - pA);
  return clamp((same / total - expected) / (1 - expected), 0, 1);
}
