import type { FeedAlgo } from '../domain/types';
import { runSimulation, type FinalMetrics, type SimConfig } from './society';

export type Grade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

/** Combines segregation, extremes, tolerated intensity and screen time into 0..100 (higher is better). */
export function gradeScore(m: Pick<FinalMetrics, 'segregation' | 'extremeShare' | 'meanTolerance' | 'postsPerDay'>): number {
  const penSeg = Math.min(1, m.segregation) * 25;
  const penExt = Math.min(1, m.extremeShare / 0.6) * 30;
  const penTol = Math.min(1, Math.max(0, m.meanTolerance - 2) / 2) * 20;
  const penTime = Math.min(1, Math.max(0, m.postsPerDay - 15) / 45) * 25;
  return Math.max(0, 100 - penSeg - penExt - penTol - penTime);
}

export function gradeLetter(score: number): Grade {
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  if (score >= 25) return 'E';
  return 'F';
}

export interface Range { median: number; min: number; max: number }

export interface EnsembleResult {
  algo: FeedAlgo;
  seeds: number[];
  extremeShare: Range;
  meanTolerance: Range;
  postsPerDay: Range;
  segregation: Range;
  campGap: Range;
  deepTunnelShare: Range;
  topThemeShareLastWeek: Range;
  echoShareLastWeek: Range;
  lowMoodSensitiveShare: Range;
  score: Range;
  grade: Grade;
}

function range(xs: number[]): Range {
  const s = [...xs].sort((a, b) => a - b);
  return { median: s[Math.floor(s.length / 2)], min: s[0], max: s[s.length - 1] };
}

/** Run one algorithm over several seeds and report median and range. */
export function runEnsemble(algo: FeedAlgo, seeds: number[], extra: Partial<SimConfig> = {}): EnsembleResult {
  const runs = seeds.map((seed) => runSimulation({ ...extra, seed, algo }).final);
  const pick = (f: (m: FinalMetrics) => number): Range => range(runs.map(f));
  const score = range(runs.map(gradeScore));
  return {
    algo, seeds,
    extremeShare: pick((m) => m.extremeShare),
    meanTolerance: pick((m) => m.meanTolerance),
    postsPerDay: pick((m) => m.postsPerDay),
    segregation: pick((m) => m.segregation),
    campGap: pick((m) => m.polarization.campGap),
    deepTunnelShare: pick((m) => m.tunnel.deepTunnelShare),
    topThemeShareLastWeek: pick((m) => m.tunnel.topThemeShareLastWeek),
    echoShareLastWeek: pick((m) => m.tunnel.echoShareLastWeek),
    lowMoodSensitiveShare: pick((m) => m.lowMood.sensitiveShare),
    score,
    grade: gradeLetter(score.median),
  };
}
