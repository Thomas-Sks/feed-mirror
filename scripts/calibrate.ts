// Runs the 3 feed algorithms over several seeds and prints the ranges. Run after every model change.
import { runEnsemble } from '../src/core/engine/metrics';
import type { FeedAlgo } from '../src/core/domain/types';

const SEEDS = Array.from({ length: 10 }, (_, i) => 101 + i * 7);
const pct = (x: number): string => `${(x * 100).toFixed(0)}%`;

const t0 = Date.now();
for (const algo of ['infinite', 'remedies', 'chronological'] as FeedAlgo[]) {
  const r = runEnsemble(algo, SEEDS);
  const f = (x: { median: number; min: number; max: number }, fmt: (v: number) => string): string =>
    `${fmt(x.median)} [${fmt(x.min)}-${fmt(x.max)}]`;
  const d1 = (v: number): string => v.toFixed(1);
  console.log(
    `${algo.padEnd(14)} extremes ${f(r.extremeShare, pct)} | tol ${f(r.meanTolerance, d1)} | posts/day ${f(r.postsPerDay, (v) => v.toFixed(0))}` +
      ` | segregation ${f(r.segregation, (v) => v.toFixed(2))} | gap ${f(r.campGap, (v) => v.toFixed(2))}` +
      ` | tunnel ${f(r.topThemeShareLastWeek, pct)} deep ${f(r.deepTunnelShare, pct)} | echo ${f(r.echoShareLastWeek, pct)}` +
      ` | lowMood(sens) ${f(r.lowMoodSensitiveShare, pct)} | grade ${r.grade}`,
  );
}
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
