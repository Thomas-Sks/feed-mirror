// In-memory group rooms. No accounts, no names, no persistence: rooms expire after 3 hours.
import { randomBytes, randomUUID } from 'node:crypto';
import type { HistoryEntry, Post, Reaction, ThemeKey } from '../src/core/domain/types';
import { SwipeSession } from '../src/core/engine/session';
import { mirrorSummary, profileToAgent, type MirrorSummary } from '../src/core/engine/profileAgent';
import type { AgentSeed } from '../src/core/engine/society';

export type RoomStatus = 'lobby' | 'swiping' | 'results';
export type RoomMode = 'engagement' | 'remedies';

/** One participant. Their feed runs here, so their phone never learns which half they are in. */
export interface Participant {
  id: string; mode: RoomMode; submitted: boolean;
  session?: SwipeSession; seed?: AgentSeed; summary?: MirrorSummary;
}
export type FeedStep =
  | { post: Post; step: number; done: false }
  | { step: number; done: true; history: HistoryEntry[]; profile: SwipeSession['profile'] };
export interface Room {
  code: string; hostToken: string; status: RoomStatus; createdAt: number;
  participants: Map<string, Participant>; hideMood: boolean;
}
export interface PublicState { code: string; status: RoomStatus; participants: number; submitted: number; hideMood: boolean }

const TTL_MS = 3 * 60 * 60 * 1000;
const MAX_PARTICIPANTS = 60;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O

export class RoomStore {
  private rooms = new Map<string, Room>();
  private listeners = new Map<string, Set<(s: PublicState) => void>>();

  private sweep(): void {
    const now = Date.now();
    for (const [code, r] of this.rooms) if (now - r.createdAt > TTL_MS) { this.rooms.delete(code); this.listeners.delete(code); }
  }

  create(hideMood = false): Room {
    this.sweep();
    let code: string;
    do { code = Array.from({ length: 4 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join(''); } while (this.rooms.has(code));
    const room: Room = { code, hostToken: randomBytes(16).toString('hex'), status: 'lobby', createdAt: Date.now(), participants: new Map(), hideMood };
    this.rooms.set(code, room);
    return room;
  }

  get(code: string): Room | undefined {
    this.sweep();
    return this.rooms.get(code.toUpperCase());
  }

  state(room: Room): PublicState {
    const ps = [...room.participants.values()];
    return { code: room.code, status: room.status, participants: ps.length, submitted: ps.filter((p) => p.submitted).length, hideMood: room.hideMood };
  }

  private emit(room: Room): void {
    const s = this.state(room);
    this.listeners.get(room.code)?.forEach((fn) => fn(s));
  }

  subscribe(room: Room, fn: (s: PublicState) => void): () => void {
    if (!this.listeners.has(room.code)) this.listeners.set(room.code, new Set());
    this.listeners.get(room.code)!.add(fn);
    return () => this.listeners.get(room.code)?.delete(fn);
  }

  /** Assigns the feed so that the two halves stay balanced; ties are random. Not revealed until the debrief. */
  join(room: Room): Participant | null {
    if (room.status !== 'lobby' || room.participants.size >= MAX_PARTICIPANTS) return null;
    const ps = [...room.participants.values()];
    const e = ps.filter((p) => p.mode === 'engagement').length;
    const r = ps.length - e;
    const mode: RoomMode = e === r ? (Math.random() < 0.5 ? 'engagement' : 'remedies') : e < r ? 'engagement' : 'remedies';
    const p: Participant = { id: randomUUID(), mode, submitted: false };
    room.participants.set(p.id, p);
    this.emit(room);
    return p;
  }

  start(room: Room): void { if (room.status === 'lobby') { room.status = 'swiping'; this.emit(room); } }
  reveal(room: Room): void { if (room.status !== 'lobby') { room.status = 'results'; this.emit(room); } }

  /**
   * Advances a participant's feed: no reaction starts it (or returns the current post), a reaction moves to the next post.
   * After the 40th post, the server computes the profile and summary itself (nothing the phone could tamper with).
   */
  feed(room: Room, id: string, catalog: readonly Post[], reaction?: Reaction, dwellMs?: number): FeedStep | null {
    const p = room.participants.get(id);
    if (!p || room.status === 'lobby') return null;
    if (!p.session) {
      const off = new Set<ThemeKey>(room.hideMood ? ['mood'] : []);
      p.session = new SwipeSession(catalog, p.mode, randomBytes(4).readUInt32LE(0), off);
    }
    const s = p.session;
    if (reaction && !s.done) s.react(reaction, dwellMs ?? 0);
    if (s.done && !p.submitted) {
      p.seed = profileToAgent(s.profile);
      p.summary = mirrorSummary(s.history);
      p.submitted = true;
      this.emit(room);
    }
    return s.done
      ? { step: s.step, done: true, history: s.history, profile: s.profile }
      : { post: s.current!, step: s.step, done: false };
  }
}
