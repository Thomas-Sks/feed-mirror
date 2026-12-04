// POST /api/feed-check: 3 to 5 screenshots of the user's real feed -> themes.
// Images are only held in memory for the duration of the request: never written to disk, never logged.
import { THEME_KEYS } from '../src/core/domain/types';
import { llmAvailable, visionJson } from './llm';

const MAX_IMAGES = 5;
const MAX_BYTES_EACH = 1_500_000; // data URL length after client-side downscaling

const PROMPT = `You classify screenshots of a social media feed into topics.
Allowed topic keys: ${THEME_KEYS.join(', ')}.
For each screenshot, look only at the posts' topics. Ignore names, faces, usernames and ads.
Return JSON: {"themes": {"<key>": <count of posts on that topic across all screenshots>}}. Only use allowed keys. No other text.`;

export function feedCheckStatus(): { available: boolean } {
  return { available: llmAvailable() };
}

export async function feedCheck(body: unknown): Promise<{ themes: Record<string, number> }> {
  const images = (body as { images?: unknown })?.images;
  if (!Array.isArray(images) || images.length < 1 || images.length > MAX_IMAGES) throw new Error('bad_request');
  for (const img of images) {
    if (typeof img !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(img) || img.length > MAX_BYTES_EACH) throw new Error('bad_request');
  }
  const out = (await visionJson(PROMPT, images as string[])) as { themes?: Record<string, unknown> };
  const themes: Record<string, number> = {};
  for (const k of THEME_KEYS) {
    const v = out?.themes?.[k];
    if (typeof v === 'number' && v > 0 && Number.isFinite(v)) themes[k] = Math.min(100, Math.round(v));
  }
  return { themes };
}
