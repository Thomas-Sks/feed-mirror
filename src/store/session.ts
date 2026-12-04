import { reactive, shallowRef } from 'vue';
import type { Post, ThemeKey } from '../core/domain/types';
import { SwipeSession } from '../core/engine/session';
import { profileToAgent } from '../core/engine/profileAgent';
import type { AgentSeed } from '../core/engine/society';
import { RemoteSwipeSession } from '../adapters/remoteSession';

/** Group membership. The feed this participant got is not known here: the server keeps it until the reveal. */
export interface RoomMembership { code: string; participantId: string }

export const store = reactive({
  room: null as RoomMembership | null,
  catalog: [] as Post[],
  loaded: false,
  hideMood: false,
  tick: 0, // bumped after each reaction so views re-render
});

/** Solo: the feed runs in the browser. Group: it runs on the server. */
export const sessionRef = shallowRef<SwipeSession | RemoteSwipeSession | null>(null);

export async function loadCatalog(): Promise<void> {
  if (store.loaded) return;
  const res = await fetch(`${import.meta.env.BASE_URL}posts.json`);
  store.catalog = await res.json();
  store.loaded = true;
}

export function startSession(): void {
  const disabled = new Set<ThemeKey>(store.hideMood ? ['mood'] : []);
  sessionRef.value = new SwipeSession(store.catalog, 'engagement', Math.floor(Math.random() * 2 ** 31), disabled);
  store.tick++;
}

export async function startRemoteSession(code: string, participantId: string): Promise<void> {
  const s = new RemoteSwipeSession(code, participantId);
  await s.start();
  sessionRef.value = s;
  store.tick++;
}

/** The user's dot in the simulated society (solo mode). */
export function userAgentSeed(): AgentSeed | null {
  const s = sessionRef.value;
  return s ? profileToAgent(s.profile) : null;
}
