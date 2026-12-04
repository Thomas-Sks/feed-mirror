import { reactive, shallowRef } from 'vue';
import type { Post, ThemeKey } from '../core/domain/types';
import { SwipeSession } from '../core/engine/session';
import { THEME_KEYS } from '../core/domain/types';
import type { AgentSeed } from '../core/engine/society';

export interface RoomMembership { code: string; participantId: string; mode: 'engagement' | 'remedies'; submitted: boolean }

export const store = reactive({
  room: null as RoomMembership | null,
  catalog: [] as Post[],
  loaded: false,
  hideMood: false,
  tick: 0, // bumped after each reaction so views re-render
});

export const sessionRef = shallowRef<SwipeSession | null>(null);

export async function loadCatalog(): Promise<void> {
  if (store.loaded) return;
  const res = await fetch(`${import.meta.env.BASE_URL}posts.json`);
  store.catalog = await res.json();
  store.loaded = true;
}

export function startSession(mode: 'engagement' | 'remedies' = 'engagement'): void {
  const disabled = new Set<ThemeKey>(store.hideMood ? ['mood'] : []);
  sessionRef.value = new SwipeSession(store.catalog, mode, Math.floor(Math.random() * 2 ** 31), disabled);
  store.tick++;
}

/** Turns the swipe profile into the user's dot that enters the simulated society. */
export function userAgentSeed(): AgentSeed | null {
  const s = sessionRef.value;
  if (!s) return null;
  const max = Math.max(0.0001, ...THEME_KEYS.map((k) => s.profile.interest[k]));
  return {
    interest: THEME_KEYS.map((k) => Math.min(1, 0.05 + 0.95 * (s.profile.interest[k] / max))),
    tolerance: s.profile.tolerance,
    opinion: s.profile.lean * 0.6,
  };
}
