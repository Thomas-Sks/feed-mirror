import type { HistoryEntry } from '../core/domain/types';
import { buildMirror } from '../core/engine/mirror';
import { roomApi } from '../adapters/roomApi';
import { store, sessionRef, userAgentSeed } from './session';

/** Sends the participant's profile numbers (no posts, no text) to the room, once. */
export async function submitToRoom(): Promise<void> {
  const room = store.room;
  const s = sessionRef.value;
  if (!room || room.submitted || !s) return;
  const history: readonly HistoryEntry[] = s.history;
  const m = buildMirror(history);
  const seed = userAgentSeed();
  if (!seed) return;
  room.submitted = true;
  try {
    await roomApi.submit(room.code, {
      participantId: room.participantId,
      seed,
      summary: {
        intensityStart: m.intensityStart, intensityEnd: m.intensityEnd,
        topShareFirst10: m.tunnel.shareFirst10, topShareLast10: m.tunnel.shareLast10,
        leanEnd: m.polarization.leanEnd, stancePosts: m.polarization.stancePosts,
        alignedStart: m.polarization.alignedStart, alignedEnd: m.polarization.alignedEnd,
        lockInPost: m.lockInPost,
      },
    });
  } catch {
    room.submitted = false;
  }
}
