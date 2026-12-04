// Browser adapter for the room server. Only profile numbers are sent: no names, no posts, no text.
export interface RoomState { code: string; status: 'lobby' | 'swiping' | 'results'; participants: number; submitted: number; hideMood: boolean }
export interface ResultRow {
  mode: 'engagement' | 'remedies';
  seed: { interest: number[]; tolerance: number; opinion: number };
  summary: {
    intensityStart: number; intensityEnd: number; topShareFirst10: number; topShareLast10: number;
    leanEnd: number; stancePosts: number; alignedStart: number; alignedEnd: number; lockInPost: number | null;
  };
}

async function call<T>(path: string, init: RequestInit = {}, hostToken?: string): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { 'content-type': 'application/json', ...(hostToken ? { 'x-host-token': hostToken } : {}) },
  });
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json() as Promise<T>;
}

export const roomApi = {
  info: () => call<{ ips: string[]; port: number }>('/api/info'),
  create: (hideMood: boolean) => call<{ code: string; hostToken: string }>('/api/rooms', { method: 'POST', body: JSON.stringify({ hideMood }) }),
  join: (code: string) => call<{ participantId: string; mode: 'engagement' | 'remedies'; hideMood: boolean }>(`/api/rooms/${code}/join`, { method: 'POST' }),
  start: (code: string, token: string) => call<RoomState>(`/api/rooms/${code}/start`, { method: 'POST' }, token),
  reveal: (code: string, token: string) => call<RoomState>(`/api/rooms/${code}/reveal`, { method: 'POST' }, token),
  submit: (code: string, body: unknown) => call<{ ok: boolean }>(`/api/rooms/${code}/submit`, { method: 'POST', body: JSON.stringify(body) }),
  results: (code: string, token: string) => call<{ status: string; participants: ResultRow[] }>(`/api/rooms/${code}/results`, {}, token),
  me: (code: string, id: string) => call<{ revealed: boolean; mode?: 'engagement' | 'remedies' }>(`/api/rooms/${code}/me/${id}`),
};

export function watchRoom(code: string, onState: (s: RoomState) => void): () => void {
  const es = new EventSource(`/api/rooms/${code}/events`);
  es.onmessage = (e) => onState(JSON.parse(e.data));
  return () => es.close();
}
