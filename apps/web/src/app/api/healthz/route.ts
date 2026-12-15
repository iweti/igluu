import { fetchGo } from '@/lib/go-api';

export async function GET() {
  const headers = { 'cache-control': 'no-store' };

  try {
    const response = await fetchGo('/healthz', '');
    if (response.ok && (await response.json()).ok === true) {
      return Response.json({ ok: true, api: 'ready' }, { headers });
    }
  } catch {
    // Report an unavailable upstream without exposing its configuration.
  }

  return Response.json({ ok: false, api: 'unavailable' }, { status: 503, headers });
}
