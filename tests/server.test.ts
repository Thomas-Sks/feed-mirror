import { describe, expect, it } from 'vitest';
import { app } from '../server/app';

process.env.TRUST_PROXY = '1'; // as behind the Lightsail load balancer

const post = (path: string, body?: unknown, headers: Record<string, string> = {}) =>
  app.request(path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined });

async function roomWith(n: number) {
  const { code, hostToken } = await (await post('/api/rooms', {})).json();
  const ids: string[] = [];
  for (let i = 0; i < n; i++) ids.push((await (await post(`/api/rooms/${code}/join`)).json()).participantId);
  return { code, hostToken, ids };
}

/** Plays a participant's 40 posts through the server, as the phone does. Returns every response body as text. */
async function play(code: string, id: string): Promise<string[]> {
  const bodies: string[] = [];
  let r = await post(`/api/rooms/${code}/feed`, { participantId: id });
  bodies.push(await r.clone().text());
  for (let i = 0; i < 40; i++) {
    r = await post(`/api/rooms/${code}/feed`, { participantId: id, reaction: i % 3 === 0 ? 'like' : 'next', dwellMs: 3000 });
    bodies.push(await r.clone().text());
  }
  return bodies;
}

describe('room server', () => {
  it('runs a full room: create, join, start, server-side feed, reveal', async () => {
    const { code, hostToken, ids } = await roomWith(4);
    expect(code).toMatch(/^[A-Z]{4}$/);
    expect((await post(`/api/rooms/${code}/start`)).status).toBe(403); // no host token
    expect((await post(`/api/rooms/${code}/start`, undefined, { 'x-host-token': hostToken })).status).toBe(200);
    expect((await post(`/api/rooms/${code}/join`)).status).toBe(409); // closed after start

    const bodies = await play(code, ids[0]);
    const last = JSON.parse(bodies[bodies.length - 1]);
    expect(last.done).toBe(true);
    expect(last.history).toHaveLength(40);

    // the mode is not revealed before the debrief
    expect(await (await app.request(`/api/rooms/${code}/me/${ids[0]}`)).json()).toEqual({ revealed: false });
    const state = await (await app.request(`/api/rooms/${code}`)).json();
    expect(state.submitted).toBe(1);

    await post(`/api/rooms/${code}/reveal`, undefined, { 'x-host-token': hostToken });
    expect((await (await app.request(`/api/rooms/${code}/me/${ids[0]}`)).json()).revealed).toBe(true);
    const res = await (await app.request(`/api/rooms/${code}/results`, { headers: { 'x-host-token': hostToken } })).json();
    expect(res.participants).toHaveLength(1);
    expect(res.participants[0].seed.interest).toHaveLength(17); // computed by the server
    expect(res.participants[0].summary.intensityEnd).toBeGreaterThanOrEqual(1);
  });

  it('assigns balanced halves and never sends the assigned feed to the phone', async () => {
    const { code, hostToken, ids } = await roomWith(4);
    const join = await (await post(`/api/rooms/${code}/join`)).text().catch(() => '');
    expect(join).not.toMatch(/engagement|remedies|"mode"/);
    await post(`/api/rooms/${code}/start`, undefined, { 'x-host-token': hostToken });
    for (const id of ids) {
      for (const body of await play(code, id)) expect(body).not.toMatch(/engagement|remedies|"mode"/);
    }
    await post(`/api/rooms/${code}/reveal`, undefined, { 'x-host-token': hostToken });
    const res = await (await app.request(`/api/rooms/${code}/results`, { headers: { 'x-host-token': hostToken } })).json();
    const modes = res.participants.map((p: { mode: string }) => p.mode);
    expect(modes.filter((m: string) => m === 'engagement')).toHaveLength(2);
  });

  it('remedies participants really get the capped feed on the server', async () => {
    const { code, hostToken, ids } = await roomWith(6);
    await post(`/api/rooms/${code}/start`, undefined, { 'x-host-token': hostToken });
    for (const id of ids) await play(code, id);
    await post(`/api/rooms/${code}/reveal`, undefined, { 'x-host-token': hostToken });
    for (const id of ids) {
      const { mode } = await (await app.request(`/api/rooms/${code}/me/${id}`)).json();
      const history = JSON.parse((await play(code, id)).pop()!).history as { post: { intensity: number } }[];
      if (mode === 'remedies') expect(Math.max(...history.map((h) => h.post.intensity))).toBeLessThanOrEqual(2);
    }
  });

  it('rejects bad feed input and feeds before the start', async () => {
    const { code, hostToken, ids } = await roomWith(1);
    expect((await post(`/api/rooms/${code}/feed`, { participantId: ids[0] })).status).toBe(409); // lobby
    await post(`/api/rooms/${code}/start`, undefined, { 'x-host-token': hostToken });
    expect((await post(`/api/rooms/${code}/feed`, { participantId: 'nobody' })).status).toBe(409);
    expect((await post(`/api/rooms/${code}/feed`, { participantId: ids[0], reaction: 'explode' })).status).toBe(400);
    expect((await post(`/api/rooms/${code}/feed`, { participantId: 42 })).status).toBe(400);
    expect((await post(`/api/rooms/${code}/submit`, { participantId: ids[0] })).status).toBe(404); // old client-side submit is gone
  });

  it('screenshot check is off without a key', async () => {
    expect(await (await app.request('/api/feed-check')).json()).toEqual({ available: false });
    expect((await post('/api/feed-check', { images: [] })).status).toBe(503);
  });
});

describe('classroom behind one IP', () => {
  it('lets 60 people join the same room from one address', async () => {
    const { code } = await (await post('/api/rooms', {}, { 'x-forwarded-for': '198.51.100.1' })).json();
    let ok = 0;
    for (let i = 0; i < 60; i++) if ((await post(`/api/rooms/${code}/join`, undefined, { 'x-forwarded-for': '203.0.113.9' })).status === 200) ok++;
    expect(ok).toBe(60);
    expect((await post(`/api/rooms/${code}/join`, undefined, { 'x-forwarded-for': '203.0.113.9' })).status).toBe(409); // room full
  });

  it('a forged X-Forwarded-For prefix does not escape the rate limit', async () => {
    let limitedCount = 0;
    for (let i = 0; i < 14; i++) {
      // the client forges a new first entry each time; the balancer appends the real address last
      const r = await post('/api/rooms', {}, { 'x-forwarded-for': `10.0.0.${i}, 192.0.2.77` });
      if (r.status === 429) limitedCount++;
    }
    expect(limitedCount).toBeGreaterThan(0);
  });
});
