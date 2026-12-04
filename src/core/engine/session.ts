import type { FeedMode, HistoryEntry, Post, Reaction, ThemeKey } from '../domain/types';
import { applyReaction, createProfile, pickNextPost, SESSION_LENGTH } from './feedAlgorithm';
import { createRng, type Rng } from './rng';
import type { Profile } from '../domain/types';

/** A 40-post swipe session. Pure logic: the UI measures dwell time and calls react(). */
export class SwipeSession {
  readonly profile: Profile = createProfile();
  readonly history: HistoryEntry[] = [];
  current: Post | null = null;
  private readonly shown = new Set<string>();
  private readonly shownPosts: Post[] = [];
  private readonly rng: Rng;

  constructor(
    private readonly catalog: readonly Post[],
    readonly mode: FeedMode,
    seed: number,
    private readonly disabledThemes: ReadonlySet<ThemeKey> = new Set(),
  ) {
    this.rng = createRng(seed);
    this.current = this.pick();
  }

  get step(): number { return this.history.length; }
  get done(): boolean { return this.history.length >= SESSION_LENGTH; }

  private pick(): Post {
    const post = pickNextPost({
      mode: this.mode, profile: this.profile, catalog: this.catalog, shown: this.shown,
      step: this.shownPosts.length, recent: this.shownPosts, rng: this.rng, disabledThemes: this.disabledThemes,
    });
    this.shown.add(post.id);
    this.shownPosts.push(post);
    return post;
  }

  /** Record the reaction to the current post and move on to the next one. */
  react(reaction: Reaction, dwellMs: number): void {
    if (!this.current || this.done) return;
    this.history.push(applyReaction(this.profile, this.current, reaction, dwellMs));
    this.current = this.done ? null : this.pick();
  }
}
