// Single LLM client (OpenAI-compatible chat completions). The key stays on the server.
// Every call has a timeout; callers fall back to the no-AI path when it fails.
const KEY = process.env.LLM_API_KEY ?? '';
const MODEL = process.env.LLM_MODEL ?? '';
const BASE = (process.env.LLM_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/$/, '');

export const llmAvailable = (): boolean => KEY.length > 0 && MODEL.length > 0;

export async function visionJson(prompt: string, images: string[], timeoutMs = 25000): Promise<unknown> {
  if (!llmAvailable()) throw new Error('llm_unavailable');
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}/chat/completions`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'content-type': 'application/json', authorization: `Bearer ${KEY}` },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [{
          role: 'user',
          content: [{ type: 'text', text: prompt }, ...images.map((url) => ({ type: 'image_url', image_url: { url } }))],
        }],
      }),
    });
    if (!res.ok) throw new Error(`llm_http_${res.status}`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return JSON.parse(data.choices?.[0]?.message?.content ?? '{}');
  } finally {
    clearTimeout(t);
  }
}
