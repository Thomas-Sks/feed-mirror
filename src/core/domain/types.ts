// Domain types. Pure data, no I/O.

export const THEME_KEYS = [
  'humor', 'animals', 'fitness', 'beauty', 'money', 'cooking', 'lifeHacks', 'mood', 'dating',
  'politics', 'climate', 'distrust', 'gaming', 'music', 'news', 'love', 'faith',
] as const;

export type ThemeKey = (typeof THEME_KEYS)[number];
export type Level = 1 | 2 | 3 | 4;
export type Stance = -1 | 0 | 1;
export type PostFormat = 'tip' | 'story' | 'rant' | 'joke' | 'list' | 'thread' | 'hotTake' | 'info' | 'pov';
export type Reaction = 'like' | 'notForMe' | 'share' | 'next';
export type FeedMode = 'engagement' | 'remedies';
export type FeedAlgo = 'infinite' | 'remedies' | 'chronological';

export const THEME_COUNT = THEME_KEYS.length;
export const themeIndex = (key: ThemeKey): number => THEME_KEYS.indexOf(key);

/** Themes where a post can take a side. */
export const POLARIZING_THEMES: readonly ThemeKey[] = [
  'politics', 'climate', 'dating', 'faith', 'distrust', 'love', 'news', 'money',
];
export const IS_POLARIZING: readonly boolean[] = THEME_KEYS.map((k) => POLARIZING_THEMES.includes(k));

export interface Post {
  id: string;
  theme: ThemeKey;
  intensity: Level;
  format: PostFormat;
  emotion: string;
  stance: Stance;
  displayName: string;
  handle: string;
  text: string;
  hashtags: string[];
}

export interface Profile {
  interest: Record<ThemeKey, number>;
  tolerance: number;
  lean: number; // -1..1, side taken in divisive themes
  seen: Record<ThemeKey, number>;
}

export interface HistoryEntry {
  post: Post;
  reaction: Reaction;
  dwellMs: number;
  signal: number;
  dwellBonus: number;
  leanAfter: number;
  toleranceAfter: number;
}
