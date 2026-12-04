// The post catalog on the server (group mode runs the feed here). Same file the browser loads.
import { existsSync, readFileSync } from 'node:fs';
import type { Post } from '../src/core/domain/types';

let cache: Post[] | null = null;

export function serverCatalog(): Post[] {
  if (cache) return cache;
  const path = ['dist/posts.json', 'public/posts.json'].find((p) => existsSync(p));
  if (!path) throw new Error('posts.json not found (run the catalog build)');
  cache = JSON.parse(readFileSync(path, 'utf8')) as Post[];
  return cache;
}
