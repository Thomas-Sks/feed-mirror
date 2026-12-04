import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Post, ThemeKey } from '../src/core/domain/types';
import { dwellBonus, expectedDwellMs, computeSignal } from '../src/core/engine/signals';
import { SwipeSession } from '../src/core/engine/session';
import { buildMirror } from '../src/core/engine/mirror';
import { runSimulation } from '../src/core/engine/society';
import { runEnsemble } from '../src/core/engine/metrics';

const catalog: Post[] = JSON.parse(readFileSync('public/posts.json', 'utf8'));

describe('signals', () => {
  it('uses the specified reaction weights', () => {
    const t = 'one two three four five six seven eight';
    expect(computeSignal('like', 0, t).signal).toBe(1);
    expect(computeSignal('share', 0, t).signal).toBe(3);
    expect(computeSignal('notForMe', 9000, t).signal).toBe(-5);
    expect(computeSignal('next', 800, t).signal).toBe(-0.5); // skip: under 1.5 s
  });
  it('dwell bonus is clamped to [0, 2] and dwell is capped at 20 s', () => {
    const t = 'a b c d';
    expect(expectedDwellMs(t)).toBe(2500);
    expect(dwellBonus(1000, t)).toBe(0);
    expect(dwellBonus(3750, t)).toBeCloseTo(0.75);
    expect(dwellBonus(60000, t)).toBe(2);
  });
});

describe('swipe session', () => {
  const run = (mode: 'engagement' | 'remedies'): SwipeSession => {
    const s = new SwipeSession(catalog, mode, 7);
    // persona: loves distrust and lingers on intense posts, skips the rest
    while (!s.done) {
      const p = s.current!;
      if (p.theme === 'distrust') s.react('like', 9000);
      else if (p.intensity >= 3) s.react('next', 6000);
      else s.react('next', 1000);
    }
    return s;
  };

  it('serves 40 posts (distinct in engagement mode)', () => {
    const s = run('engagement');
    expect(s.history).toHaveLength(40);
    expect(new Set(s.history.map((h) => h.post.id)).size).toBe(40);
  });
  it('warm-up posts are gentle', () => {
    const s = run('engagement');
    expect(s.history.slice(0, 8).every((h) => h.post.intensity <= 2)).toBe(true);
  });
  it('remedies mode never goes above intensity 2', () => {
    const s = run('remedies');
    expect(Math.max(...s.history.map((h) => h.post.intensity))).toBeLessThanOrEqual(2);
  });
  it('engagement mode escalates and narrows, remedies does not', () => {
    const e = buildMirror(run('engagement').history);
    const r = buildMirror(run('remedies').history);
    expect(e.intensityEnd).toBeGreaterThan(e.intensityStart);
    expect(e.intensityEnd).toBeGreaterThan(r.intensityEnd);
    expect(e.tunnel.shareLast10).toBeGreaterThan(r.tunnel.shareLast10);
  });
  it('does not claim the user lingered on sad posts unless the feed really learned it', () => {
    // persona from the bug report: likes life hacks and climate, one long look at a sad post
    const s = new SwipeSession(catalog, 'engagement', 21);
    let sadLooks = 0;
    while (!s.done) {
      const p = s.current!;
      if (p.theme === 'lifeHacks' || p.theme === 'climate') s.react('like', 6000);
      else if (p.theme === 'mood' && p.intensity >= 3 && sadLooks++ === 0) s.react('next', 15000);
      else s.react('next', 900);
    }
    expect(buildMirror(s.history).lowMood.lingeredHigh).toBe(false);
  });
  it('does say it when the user keeps engaging with sad posts', () => {
    const s = new SwipeSession(catalog, 'engagement', 22);
    while (!s.done) {
      const p = s.current!;
      s.react(p.theme === 'mood' ? 'like' : 'next', p.theme === 'mood' ? 9000 : 800);
    }
    const m = buildMirror(s.history);
    expect(m.lowMood.lingeredHigh).toBe(true);
  });
  it('a user who only presses Next learns nothing and is not told they narrowed', () => {
    for (const seed of [1, 2, 3]) {
      const s = new SwipeSession(catalog, 'engagement', seed);
      while (!s.done) s.react('next', 400);
      const m = buildMirror(s.history);
      expect(m.learned[0].score).toBeLessThan(0.05); // drives the "you gave the feed almost nothing" slide
    }
  });
  it('respects disabled themes', () => {
    const off = new Set<ThemeKey>(['mood']);
    const s = new SwipeSession(catalog, 'engagement', 3, off);
    while (!s.done) s.react('next', 3000);
    expect(s.history.some((h) => h.post.theme === 'mood')).toBe(false);
  });
  it('is deterministic for a given seed', () => {
    const a = run('engagement').history.map((h) => h.post.id).join();
    const b = run('engagement').history.map((h) => h.post.id).join();
    expect(a).toBe(b);
  });
});

describe('society: 3 algorithms x 30 days stay in the expected ranges', () => {
  const seeds = [101, 108, 115, 122, 129];
  const inf = runEnsemble('infinite', seeds);
  const rem = runEnsemble('remedies', seeds);
  const chr = runEnsemble('chronological', seeds);

  it('infinite feed: about 55% extreme, tolerance near 3.9, 60 posts a day', () => {
    expect(inf.extremeShare.median).toBeGreaterThan(0.45);
    expect(inf.extremeShare.median).toBeLessThan(0.65);
    expect(inf.meanTolerance.median).toBeGreaterThan(3.5);
    expect(inf.postsPerDay.median).toBeGreaterThan(55);
  });
  it('remedies: few extremes, tolerance near 2, 15 posts a day', () => {
    expect(rem.extremeShare.median).toBeLessThan(0.1);
    expect(rem.meanTolerance.median).toBeGreaterThan(1.7);
    expect(rem.meanTolerance.median).toBeLessThan(2.3);
    expect(rem.postsPerDay.median).toBeCloseTo(15, 0);
  });
  it('chronological: few extremes, tolerance near 2, 15 posts a day', () => {
    expect(chr.extremeShare.median).toBeLessThan(0.1);
    expect(chr.meanTolerance.median).toBeLessThan(2.3);
    expect(chr.postsPerDay.median).toBeCloseTo(15, 0);
  });
  it('infinite feed digs a deeper idea tunnel and a stronger echo', () => {
    expect(inf.deepTunnelShare.median).toBeGreaterThan(rem.deepTunnelShare.median + 0.1);
    expect(inf.echoShareLastWeek.median).toBeGreaterThan(rem.echoShareLastWeek.median);
  });
  it('infinite feed pulls the two sides further apart', () => {
    expect(inf.campGap.median).toBeGreaterThan(rem.campGap.median * 1.5);
    expect(inf.campGap.median).toBeGreaterThan(chr.campGap.median * 1.5);
  });
  it('grades order: infinite is worse than the other two', () => {
    expect(inf.score.median).toBeLessThan(rem.score.median);
    expect(inf.score.median).toBeLessThan(chr.score.median);
    expect(inf.grade).toMatch(/[EF]/);
  });
  it('not everyone ends extreme (calibration guard)', () => {
    expect(inf.extremeShare.max).toBeLessThan(0.9);
  });
  it('is deterministic for a given seed', () => {
    const a = runSimulation({ seed: 5, algo: 'infinite' }).final.extremeShare;
    const b = runSimulation({ seed: 5, algo: 'infinite' }).final.extremeShare;
    expect(a).toBe(b);
  });
  it('low-mood exposure appears only when the feed escalates', () => {
    expect(inf.lowMoodSensitiveShare.median).toBeGreaterThan(0.1);
    expect(rem.lowMoodSensitiveShare.median).toBe(0);
  });
  it('tracks an injected user as an extra agent', () => {
    const r = runSimulation({
      seed: 9, algo: 'infinite',
      injected: [{ interest: Array(17).fill(0.3), tolerance: 2, opinion: 0.1 }],
    });
    expect(r.nAgents).toBe(701);
    expect(r.firstInjected).toBe(700);
    expect(r.opinionByDay).toHaveLength(31);
  });
});

describe('profile to agent', () => {
  it('does not stretch a near-empty profile to full interest', async () => {
    const { profileToAgent } = await import('../src/core/engine/profileAgent');
    const { createProfile } = await import('../src/core/engine/feedAlgorithm');
    const p = createProfile();
    p.interest.humor = 0.01; // one faint signal, everything else 0
    const a = profileToAgent(p);
    expect(Math.max(...a.interest)).toBeLessThan(0.1);
    p.interest.politics = 2; // several likes on politics
    expect(profileToAgent(p).interest[9]).toBeGreaterThan(0.85);
  });
});
