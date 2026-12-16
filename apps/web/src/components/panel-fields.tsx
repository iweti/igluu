export const panelField =
  'border-site-line bg-site-bg min-h-11 w-full rounded-md border px-3 font-normal';

export async function postPanel(path: string, data: unknown, method: 'POST' | 'PATCH' = 'POST') {
  return fetch(path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(8000),
  });
}

export async function panelError(response: Response, fallback: string) {
  try {
    const body = await response.json();
    return typeof body.error === 'string' ? body.error : fallback;
  } catch {
    return fallback;
  }
}
