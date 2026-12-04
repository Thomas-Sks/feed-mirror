import { reactive } from 'vue';
import type { FeedAlgo } from '../core/domain/types';
import type { EnsembleResult } from '../core/engine/metrics';
import type { SimResult } from '../core/engine/society';
import { sessionRef, userAgentSeed } from './session';
import SimWorker from '../workers/sim.worker?worker';

export type CityData = {
  display: Pick<SimResult, 'algo' | 'nAgents' | 'firstInjected' | 'days' | 'opinionByDay' | 'toleranceByDay' | 'cutsByDay' | 'final'>;
  ensemble: EnsembleResult;
};
export const simState = reactive({
  status: 'idle' as 'idle' | 'running' | 'done' | 'error',
  forSession: null as unknown,
  cities: null as Record<FeedAlgo, CityData> | null,
});

export const SEEDS = Array.from({ length: 12 }, (_, i) => 101 + i * 7);

/** Runs the 3 societies in a Web Worker (12 seeds each) with the user as an extra agent. */
export function ensureSimulation(): void {
  const s = sessionRef.value;
  if (!s) return;
  if (simState.forSession === s && simState.status !== 'idle') return;
  simState.forSession = s;
  simState.status = 'running';
  const seed = userAgentSeed();
  const worker = new SimWorker();
  worker.onmessage = (e: MessageEvent<Record<FeedAlgo, CityData>>) => {
    simState.cities = e.data;
    simState.status = 'done';
    worker.terminate();
  };
  worker.onerror = () => { simState.status = 'error'; worker.terminate(); };
  worker.postMessage({ injected: seed ? [{ ...seed, interest: [...seed.interest] }] : [], seeds: [...SEEDS] });
}

export const CITY_LABEL: Record<FeedAlgo, string> = {
  infinite: 'Infinite feed',
  remedies: 'Feed with remedies',
  chronological: 'Chronological feed',
};
