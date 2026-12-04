import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';
import { networkInterfaces } from 'node:os';
import { getConnInfo } from '@hono/node-server/conninfo';
import type { Context } from 'hono';
import { RoomStore } from './rooms';
import { serverCatalog } from './catalog';
import type { Reaction } from '../src/core/domain/types';
import { feedCheck, feedCheckStatus } from './feedCheck';

export const store = new RoomStore();
export const app = new Hono();

// Small in-memory rate limit: protects the endpoints that create state.
const hits = new Map<string, number[]>();
function limited(key: string, max: number, windowMs = 60_000): boolean {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > windowMs) hits.delete(k);
  return list.length > max;
}
// Client address for rate limits. Behind the Lightsail load balancer (TRUST_PROXY=1) the real client is the
// LAST X-Forwarded-For entry, the one the balancer appends: earlier entries can be forged by the client.
function ipOf(c: Context): string {
  if (process.env.TRUST_PROXY === '1') {
    const xff = c.req.header('x-forwarded-for');
    if (xff) return xff.split(',').pop()!.trim();
  }
  try { return getConnInfo(c).remote.address ?? 'local'; } catch { return 'local'; }
}

const num = (v: unknown, lo: number, hi: number): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : null;


app.get('/api/info', (c) => {
  const ips: string[] = [];
  for (const list of Object.values(networkInterfaces())) for (const n of list ?? []) if (n.family === 'IPv4' && !n.internal) ips.push(n.address);
  // Home networks and phone hotspots (172.20.10.x) first; VPN (100.x) next; docker or WSL bridges (172.16-31) last, phones usually cannot reach them.
  const rank = (ip: string): number => (ip.startsWith('192.168.') || ip.startsWith('172.20.10.') ? 0 : ip.startsWith('10.') || ip.startsWith('100.') ? 1 : /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ? 3 : 2);
  ips.sort((a, b) => rank(a) - rank(b));
  return c.json({ ips, port: Number(process.env.PORT ?? 5173) });
});

app.post('/api/rooms', async (c) => {
  if (limited('create:' + ipOf(c), 10)) return c.json({ error: 'rate_limited' }, 429);
  const body = await c.req.json().catch(() => ({}));
  const room = store.create(Boolean(body?.hideMood));
  return c.json({ code: room.code, hostToken: room.hostToken });
});

app.get('/api/rooms/:code', (c) => {
  const room = store.get(c.req.param('code'));
  return room ? c.json(store.state(room)) : c.json({ error: 'not_found' }, 404);
});

app.post('/api/rooms/:code/join', (c) => {
  // A whole classroom often shares one public IP: allow two full rooms (2 x 60) per minute.
  if (limited('join:' + ipOf(c), 120)) return c.json({ error: 'rate_limited' }, 429);
  const room = store.get(c.req.param('code'));
  if (!room) return c.json({ error: 'not_found' }, 404);
  const p = store.join(room);
  if (!p) return c.json({ error: 'closed_or_full' }, 409);
    // The feed this participant got is NOT sent: the server runs it (see /feed) and reveals it at the debrief.
  return c.json({ participantId: p.id, hideMood: room.hideMood });
});

const hostOnly = (code: string, token: string | undefined) => {
  const room = store.get(code);
  return room && token && token === room.hostToken ? room : null;
};

app.post('/api/rooms/:code/start', (c) => {
  const room = hostOnly(c.req.param('code'), c.req.header('x-host-token'));
  if (!room) return c.json({ error: 'forbidden' }, 403);
  store.start(room);
  return c.json(store.state(room));
});

app.post('/api/rooms/:code/reveal', (c) => {
  const room = hostOnly(c.req.param('code'), c.req.header('x-host-token'));
  if (!room) return c.json({ error: 'forbidden' }, 403);
  store.reveal(room);
  return c.json(store.state(room));
});

const REACTIONS: readonly Reaction[] = ['like', 'notForMe', 'share', 'next'];
app.post('/api/rooms/:code/feed', async (c) => {
  const room = store.get(c.req.param('code'));
  if (!room) return c.json({ error: 'not_found' }, 404);
  const b = (await c.req.json().catch(() => null)) as Record<string, unknown> | null;
  const id = b?.participantId;
  if (typeof id !== 'string' || id.length > 64) return c.json({ error: 'bad_request' }, 400);
  if (limited('feed:' + id, 120)) return c.json({ error: 'rate_limited' }, 429);
  let reaction: Reaction | undefined;
  let dwell: number | undefined;
  if (b?.reaction !== undefined) {
    if (!REACTIONS.includes(b.reaction as Reaction)) return c.json({ error: 'bad_request' }, 400);
    reaction = b.reaction as Reaction;
    dwell = num(b.dwellMs, 0, 20000) ?? 0;
  }
  const step = store.feed(room, id, serverCatalog(), reaction, dwell);
  return step ? c.json(step) : c.json({ error: 'not_found_or_not_started' }, 409);
});

app.get('/api/rooms/:code/results', (c) => {
  const room = hostOnly(c.req.param('code'), c.req.header('x-host-token'));
  if (!room) return c.json({ error: 'forbidden' }, 403);
  const participants = [...room.participants.values()].filter((p) => p.submitted).map((p) => ({ mode: p.mode, seed: p.seed, summary: p.summary }));
  return c.json({ status: room.status, participants });
});

// A participant learns which half they were in only at the debrief.
app.get('/api/rooms/:code/me/:id', (c) => {
  const room = store.get(c.req.param('code'));
  if (!room) return c.json({ error: 'not_found' }, 404);
  if (room.status !== 'results') return c.json({ revealed: false });
  const p = room.participants.get(c.req.param('id'));
  return p ? c.json({ revealed: true, mode: p.mode }) : c.json({ error: 'not_found' }, 404);
});

app.get('/api/rooms/:code/events', (c) => {
  const room = store.get(c.req.param('code'));
  if (!room) return c.json({ error: 'not_found' }, 404);
  return streamSSE(c, async (stream) => {
    await stream.writeSSE({ data: JSON.stringify(store.state(room)) });
    const off = store.subscribe(room, (s) => { void stream.writeSSE({ data: JSON.stringify(s) }); });
    const ping = setInterval(() => { void stream.writeSSE({ event: 'ping', data: '' }); }, 15000);
    await new Promise<void>((resolve) => stream.onAbort(() => { off(); clearInterval(ping); resolve(); }));
  });
});

// Optional screenshot check. Spends the key owner's credits, so it is rate limited per IP.
app.get('/api/feed-check', (c) => c.json(feedCheckStatus()));
app.post('/api/feed-check', async (c) => {
  if (!feedCheckStatus().available) return c.json({ error: 'unavailable' }, 503);
  if (limited('vision:' + ipOf(c), 4, 10 * 60_000)) return c.json({ error: 'rate_limited' }, 429);
  try {
    return c.json(await feedCheck(await c.req.json().catch(() => null)));
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'error';
    return c.json({ error: msg === 'bad_request' ? 'bad_request' : 'failed' }, msg === 'bad_request' ? 400 : 502);
  }
});
