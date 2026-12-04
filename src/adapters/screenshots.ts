// Downscales screenshots in the browser before sending: max 1024 px, JPEG. Files are never stored.
export async function toSmallDataUrl(file: File, max = 1024): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return canvas.toDataURL('image/jpeg', 0.72);
}

export async function checkFeed(images: string[]): Promise<Record<string, number>> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 30000);
  try {
    const res = await fetch('/api/feed-check', {
      method: 'POST', signal: ctrl.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ images }),
    });
    if (!res.ok) throw new Error(String(res.status));
    return ((await res.json()) as { themes: Record<string, number> }).themes;
  } finally {
    clearTimeout(t);
  }
}

export async function feedCheckAvailable(): Promise<boolean> {
  try {
    const r = await fetch('/api/feed-check');
    return r.ok && ((await r.json()) as { available: boolean }).available;
  } catch {
    return false; // static hosting without the server: simple version only
  }
}
