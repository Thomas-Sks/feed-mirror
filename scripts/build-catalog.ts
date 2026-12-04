// Builds public/posts.json from the hand-written batches in src/content.
import { writeFileSync } from 'node:fs';
import { BATCH_1 } from '../src/content/batch1';
import { BATCH_2A } from '../src/content/batch2a';
import { BATCH_2B } from '../src/content/batch2b';
import type { Post } from '../src/core/domain/types';

// Append new batches only: existing ids must never change.
const rows = [...BATCH_1, ...BATCH_2A, ...BATCH_2B];
const posts: Post[] = rows.map(([theme, intensity, format, emotion, stance, displayName, handle, text, hashtags], i) => ({
  id: `p${String(i + 1).padStart(4, '0')}`,
  theme, intensity, format, emotion, stance, displayName, handle: `@${handle}`, text, hashtags,
}));
writeFileSync('public/posts.json', JSON.stringify(posts, null, 1));
console.log(`wrote ${posts.length} posts`);
