// Group mode: the server runs the feed. The phone sends each reaction and receives the next post,
// so it never knows which feed it was given. The full history comes back once the 40 posts are done.
import type { HistoryEntry, Post, Profile, Reaction } from '../core/domain/types';
import { createProfile, SESSION_LENGTH } from '../core/engine/feedAlgorithm';

interface FeedResponse { post?: Post; step: number; done: boolean; history?: HistoryEntry[]; profile?: Profile }

export class RemoteSwipeSession {
  current: Post | null = null;
  step = 0;
  done = false;
  history: HistoryEntry[] = [];
  profile: Profile = createProfile();
  readonly remote = true;
  private busy = false;

  constructor(private readonly code: string, private readonly participantId: string) {}

  private async call(body: Record<string, unknown>): Promise<void> {
    const res = await fetch(`/api/rooms/${this.code}/feed`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ participantId: this.participantId, ...body }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const r = (await res.json()) as FeedResponse;
    this.step = r.step;
    this.done = r.done;
    this.current = r.post ?? null;
    if (r.history) this.history = r.history;
    if (r.profile) this.profile = r.profile;
  }

  start(): Promise<void> { return this.call({}); }

  async react(reaction: Reaction, dwellMs: number): Promise<void> {
    if (this.busy || this.done) return;
    this.busy = true;
    try { await this.call({ reaction, dwellMs: Math.round(dwellMs) }); } finally { this.busy = false; }
  }

  get length(): number { return SESSION_LENGTH; }
}
