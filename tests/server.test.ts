import { describe, expect, it } from 'vitest';
import { app } from '../server/app';

const post = (path: string, body?: unknown, headers: Record<string, string> = {}) =>
  app.request(path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined });

const seed = { interest: Array(17).fill(0.2), tolerance: 2, opinion: 0.1 };
const summary = { intensityStart: 1.4, intensityEnd: 2.5, topShareFirst10: 0.1, topShareLast10: 0.4, leanEnd: 0.3, stancePosts: 6, alignedStart: 0.5, alignedEnd: 0.8, lockInPost: 14 };

describe('room server', () => {
  it('runs a full room: create, join, start, submit, reveal', async () => {
    const { code, hostToken } = await (await post('/api/rooms', {})).json();
    expect(code).toMatch(/^[A-Z]{4}$/);
    const modes: string[] = [];
    const ids: string[] = [];
    for (let i = 0; i < 4; i++) {
      const j = await (await post(`/api/rooms/${code}/join`)).json();
      modes.push(j.mode); ids.push(j.participantId);
    }
    // balanced halves
    expect(modes.filter((m) => m === 'engagement')).toHaveLength(2);
    expect((await post(`/api/rooms/${code}/start`)).status).toBe(403); // no host token
    expect((await post(`/api/rooms/${code}/start`, undefined, { 'x-host-token': hostToken })).status).toBe(200);
    expect((await post(`/api/rooms/${code}/join`)).status).toBe(409); // closed after start
    expect((await post(`/api/rooms/${code}/submit`, { participantId: ids[0], seed, summary })).status).toBe(200);
    expect((await post(`/api/rooms/${code}/submit`, { participantId: ids[0], seed, summary })).status).toBe(409); // once
    // the mode is not revealed before the debrief
    expect(await (await app.request(`/api/rooms/${code}/me/${ids[0]}`)).json()).toEqual({ revealed: false });
    await post(`/api/rooms/${code}/reveal`, undefined, { 'x-host-token': hostToken });
    expect((await (await app.request(`/api/rooms/${code}/me/${ids[0]}`)).json()).revealed).toBe(true);
    const res = await (await app.request(`/api/rooms/${code}/results`, { headers: { 'x-host-token': hostToken } })).json();
    expect(res.participants).toHaveLength(1);
  });

  it('rejects out-of-range profile data', async () => {
    const { code, hostToken } = await (await post('/api/rooms', {})).json();
    const { participantId } = await (await post(`/api/rooms/${code}/join`)).json();
    await post(`/api/rooms/${code}/start`, undefined, { 'x-host-token': hostToken });
    const bad = { ...seed, opinion: 7 };
    expect((await post(`/api/rooms/${code}/submit`, { participantId, seed: bad, summary })).status).toBe(400);
    expect((await post(`/api/rooms/${code}/submit`, { participantId, seed: { ...seed, interest: [1] }, summary })).status).toBe(400);
  });

  it('screenshot check is off without a key', async () => {
    expect(await (await app.request('/api/feed-check')).json()).toEqual({ available: false });
    expect((await post('/api/feed-check', { images: [] })).status).toBe(503);
  });
});

describe('classroom behind one IP', () => {
  it('lets 60 people join the same room from one address', async () => {
    const { code } = await (await post('/api/rooms', {})).json();
    let ok = 0;
    for (let i = 0; i < 60; i++) if ((await post(`/api/rooms/${code}/join`, undefined, { 'x-forwarded-for': '203.0.113.9' })).status === 200) ok++;
    expect(ok).toBe(60);
    expect((await post(`/api/rooms/${code}/join`, undefined, { 'x-forwarded-for': '203.0.113.9' })).status).toBe(409); // room full
  });
});
