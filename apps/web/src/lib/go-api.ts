import 'server-only';
import { isIP } from 'node:net';
import { Readable } from 'node:stream';
import { request as requestUpstream } from 'undici';

const sessionCookies = ['igluu_session', 'bookinfy_session'];

function originUrl(value: string): URL {
  const url = new URL(value);
  if (
    (url.protocol !== 'https:' && !(url.protocol === 'http:' && isLoopback(url))) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error('Configure uma origem HTTPS ou HTTP em loopback.');
  }
  return url;
}

function isLoopback(url: URL) {
  return (
    url.hostname === 'localhost' ||
    url.hostname === '[::1]' ||
    (isIP(url.hostname) === 4 && url.hostname.startsWith('127.'))
  );
}

function apiUrl(path: string) {
  return new URL(path, originUrl(process.env.IGLUU_API_URL || 'http://127.0.0.1:8080'));
}

function apiHeaders(cookie?: string) {
  const headers: Record<string, string> = {};
  if (cookie) headers.cookie = cookie;
  const previewKey = process.env.IGLUU_API_PREVIEW_BYPASS;
  if (previewKey) headers['x-vercel-protection-bypass'] = previewKey;
  return headers;
}

function allowedCookieName(cookie: string) {
  const equals = cookie.indexOf('=');
  return equals > 0 && sessionCookies.includes(cookie.slice(0, equals).trim());
}

export function sessionCookieHeader(cookie: string | null) {
  return cookie
    ?.split(';')
    .map((part) => part.trim())
    .filter(allowedCookieName)
    .join('; ');
}

export function fetchGo(path: string, cookie: string) {
  return fetch(apiUrl(path), {
    headers: apiHeaders(cookie),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  });
}

function validSessionOrigin(request: Request) {
  const configured = process.env.IGLUU_PUBLIC_ORIGIN;
  const host = request.headers.get('host');
  if (!host || /[\s/\\@?#]/.test(host)) return false;

  const publicUrl = configured ? originUrl(configured) : null;
  let incoming: URL;
  try {
    incoming = originUrl(`${publicUrl?.protocol ?? 'http:'}//${host}`);
  } catch {
    return false;
  }
  if (publicUrl && incoming.origin !== publicUrl.origin) return false;

  const origin = request.headers.get('origin');
  const fetchSite = request.headers.get('sec-fetch-site');
  return (
    (origin === null || origin === incoming.origin) &&
    (fetchSite === null || fetchSite === 'same-origin' || fetchSite === 'none')
  );
}

function proxyError(status: number, error: string) {
  return Response.json({ error }, { status, headers: { 'cache-control': 'no-store' } });
}

export async function forwardToGo(request: Request, path: string) {
  try {
    const isWrite = !['GET', 'HEAD'].includes(request.method);
    if (isWrite && !validSessionOrigin(request)) {
      return proxyError(403, 'Origem da solicitação não autorizada.');
    }

    const headers = apiHeaders(sessionCookieHeader(request.headers.get('cookie')));
    if (isWrite) {
      for (const name of ['origin', 'sec-fetch-site', 'content-type']) {
        const value = request.headers.get(name);
        if (value !== null) headers[name] = value;
      }
    }

    const upstream = await requestUpstream(apiUrl(path), {
      method: request.method,
      headers,
      body: request.body ? Readable.from(request.body) : null,
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(8000)]),
    });
    const responseHeaders = new Headers({ 'cache-control': 'no-store' });
    for (const name of ['content-type', 'x-content-type-options', 'retry-after']) {
      const value = upstream.headers[name];
      if (typeof value === 'string') responseHeaders.set(name, value);
    }
    if (isWrite && (path === '/v1/session' || path === '/v1/session/password')) {
      for (const cookie of [upstream.headers['set-cookie'] ?? []].flat()) {
        if (allowedCookieName(cookie)) responseHeaders.append('set-cookie', cookie);
      }
    }
    const body = await upstream.body.arrayBuffer();
    return new Response(body.byteLength ? body : null, {
      status: upstream.statusCode,
      headers: responseHeaders,
    });
  } catch {
    return proxyError(502, 'Não foi possível consultar a API.');
  }
}
