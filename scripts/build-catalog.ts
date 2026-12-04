// Builds public/posts.json (swipe catalog) and public/posts-pending.json (mood 3-4 awaiting human review).
import { writeFileSync } from 'node:fs';
import { BATCH_1, type PostRow } from '../src/content/batch1';
import { BATCH_2A } from '../src/content/batch2a';
import { BATCH_2B } from '../src/content/batch2b';
import { BATCH_3A } from '../src/content/batch3a';
import { BATCH_3B } from '../src/content/batch3b';
import { MOOD_PENDING, APPROVED_MOOD_IDS } from '../src/content/moodPending';
import type { Post } from '../src/core/domain/types';

const toPost = (prefix: string, offset = 0) =>
  ([theme, intensity, format, emotion, stance, displayName, handle, text, hashtags]: PostRow, i: number): Post => ({
    id: `${prefix}${String(i + 1 + offset).padStart(prefix === 'p' ? 4 : 3, '0')}`,
    theme, intensity, format, emotion, stance, displayName, handle: `@${handle}`, text, hashtags,
  });

// Append new batches only: existing ids must never change.
const rows = [...BATCH_1, ...BATCH_2A, ...BATCH_2B, ...BATCH_3A, ...BATCH_3B];
const mood = MOOD_PENDING.map(toPost('m'));
const approved = mood.filter((p) => APPROVED_MOOD_IDS.includes(p.id));
const pending = mood.filter((p) => !APPROVED_MOOD_IDS.includes(p.id));
const posts = [...rows.map(toPost('p')), ...approved];

writeFileSync('public/posts.json', JSON.stringify(posts, null, 1));
writeFileSync('public/posts-pending.json', JSON.stringify(pending, null, 1));
console.log(`wrote ${posts.length} posts (${approved.length} approved mood 3-4), ${pending.length} pending review`);
