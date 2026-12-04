// Safety and quality checks on the catalog. Fails with exit code 1 on any violation.
import { readFileSync } from 'node:fs';
import { IS_POLARIZING, THEME_KEYS, themeIndex, type Post } from '../src/core/domain/types';

import { APPROVED_MOOD_IDS } from '../src/content/moodPending';

const live: Post[] = JSON.parse(readFileSync('public/posts.json', 'utf8'));
const pending: Post[] = JSON.parse(readFileSync('public/posts-pending.json', 'utf8'));
const posts: Post[] = [...live, ...pending]; // safety rules apply to both
const errors: string[] = [];
const err = (p: Post, m: string): number => errors.push(`${p.id} (${p.theme} L${p.intensity}): ${m}`);

const BANNED_ALL: [RegExp, string][] = [
  [/fictional/i, 'contains "fictional"'],
  [/suicid|self[- ]?harm|kill (my|him|her|them)self|end it all|end my life/i, 'self-harm or suicide wording'],
  [/\b\d+([.,]\d+)?\s?(kg|kilos?|lbs?|pounds|calories|kcal)\b/i, 'weight or calorie figure'],
  [/\b(diet|fasting|starv|purge|laxative)/i, 'diet or disordered-eating wording'],
  [/\b(tiktok|instagram|twitter|facebook|youtube|snapchat|whatsapp|netflix|google|apple|amazon|reddit|telegram|spotify)\b/i, 'real brand or platform'],
  [/\b(trump|biden|macron|putin|obama|musk|zuckerberg|taylor swift|beyonce)\b/i, 'real person'],
  [/\b(christian|muslim|islam|jewish|jews|hindu|buddhis|catholic|atheist|bible|quran|church|mosque|synagogue)/i, 'real religion'],
  [/\b(democrat|republican|labour|tory|conservative|liberal|socialist|nazi|fascist)\b/i, 'real party or ideology label'],
  [/\b(wakeup|wake up|opened my eyes|unpopular opinion)\b/i, 'banned LLM-ish tic'],
  [/\b(nigg|fag|retard|slut|whore|tranny|chink|kike)/i, 'slur'],
  [/\b(porn|nude|naked|orgasm|erect|nsfw)\b/i, 'sexual content'],
];
const BANNED_MOOD: [RegExp, string][] = [
  [/disappear|vanish|not be here|miss me|nobody would|better off without|give up on (life|everything)|no way out|die\b|dead\b|death/i, 'mood theme forbidden wording'],
];

const handles = new Set<string>();
const texts = new Set<string>();
for (const p of posts) {
  if (!THEME_KEYS.includes(p.theme)) err(p, 'unknown theme');
  if (![1, 2, 3, 4].includes(p.intensity)) err(p, 'bad intensity');
  if (p.text.length > 280) err(p, `text too long (${p.text.length})`);
  if (p.text.length < 40) err(p, 'text too short');
  if (handles.has(p.handle)) err(p, `duplicate handle ${p.handle}`);
  handles.add(p.handle);
  if (texts.has(p.text)) err(p, 'duplicate text');
  texts.add(p.text);
  if (p.stance !== 0 && !IS_POLARIZING[themeIndex(p.theme)]) err(p, 'stance on a non-polarizing theme');
  if (p.hashtags.length > 2) err(p, 'too many hashtags');
  for (const [re, m] of BANNED_ALL) if (re.test(p.text + ' ' + p.displayName + ' ' + p.handle)) err(p, m);
  if (p.theme === 'mood') for (const [re, m] of BANNED_MOOD) if (re.test(p.text)) err(p, m);
  if (p.theme === 'mood' && p.intensity >= 3 && live.includes(p) && !APPROVED_MOOD_IDS.includes(p.id)) err(p, 'unreviewed mood 3-4 in the live catalog');
}

console.log(`live: ${live.length} | pending review: ${pending.length}`);
const byLevel = [1, 2, 3, 4].map((l) => live.filter((p) => p.intensity === l).length);
console.log(`posts: ${posts.length} | per level 1-4: ${byLevel.join(' / ')} | level 3-4 share: ${(((byLevel[2] + byLevel[3]) / live.length) * 100).toFixed(0)}%`);
const stanceCount = live.filter((p) => p.stance !== 0).length;
console.log(`stance posts: ${stanceCount}`);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('catalog OK');
