// In-memory group rooms. No accounts, no names, no persistence: rooms expire after 3 hours.
import { randomBytes, randomUUID } from 'node:crypto';

export type RoomStatus = 'lobby' | 'swiping' | 'results';
export type RoomMode = 'engagement' | 'remedies';

export interface AgentSeedDto { interest: number[]; tolerance: number; opinion: number }
export interface SummaryDto {
  intensityStart: number; intensityEnd: number;
  topShareFirst10: number; topShareLast10: number;
  leanEnd: number; stancePosts: number; alignedStart: number; alignedEnd: number;
  lockInPost: number | null;
}
export interface Participant {
  id: string; mode: RoomMode; submitted: boolean; seed?: AgentSeedDto; summary?: SummaryDto;
}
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

  submit(room: Room, id: string, seed: AgentSeedDto, summary: SummaryDto): boolean {
    const p = room.participants.get(id);
    if (!p || room.status === 'lobby' || p.submitted) return false;
    p.seed = seed; p.summary = summary; p.submitted = true;
    this.emit(room);
    return true;
  }
}
