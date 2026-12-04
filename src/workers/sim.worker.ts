import { runSimulation } from '../core/engine/society';
import { runEnsemble } from '../core/engine/metrics';
import type { FeedAlgo } from '../core/domain/types';
import type { AgentSeed } from '../core/engine/society';

export interface WorkerRequest {
  injected?: AgentSeed[]; // solo: the user, in all 3 cities
  seeds: number[];
  groups?: Partial<Record<FeedAlgo, AgentSeed[]>>; // group: real participants per city
}

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const { injected = [], seeds, groups } = e.data;
  const out: Record<string, unknown> = {};
  const algos: FeedAlgo[] = groups ? (Object.keys(groups) as FeedAlgo[]) : ['infinite', 'remedies', 'chronological'];
  for (const algo of algos) {
    const injected_ = groups ? groups[algo] ?? [] : injected;
    const display = runSimulation({ seed: seeds[0], algo, injected: injected_ });
    const ensemble = runEnsemble(algo, seeds, { injected: injected_ });
    out[algo] = {
      display: {
        algo, nAgents: display.nAgents, firstInjected: display.firstInjected, days: display.days,
        opinionByDay: display.opinionByDay, toleranceByDay: display.toleranceByDay,
        cutsByDay: display.cutsByDay, final: display.final,
      },
      ensemble,
    };
  }
  (self as unknown as Worker).postMessage(out);
};
