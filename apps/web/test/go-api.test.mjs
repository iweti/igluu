import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';

const session = '/v1/session';
const staffRoute = '/v1/owner/businesses/studio-aurora/staff';
const passwordRoute = '/v1/session/password';
const ownAgenda = '/v1/owner/businesses/studio-aurora/agenda?date=2026-12-08';
const appointment =
  '/v1/owner/businesses/studio-aurora/appointments/00000000-0000-4000-8000-000000000001';
const otherAgenda = '/v1/owner/businesses/aurora-jardins/agenda?date=2026-12-08';
const savedCookie = 'igluu_session=fixture; Path=/; HttpOnly; Secure; SameSite=Lax';
const clearedSession = 'igluu_session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax';
const clearedLegacy =
  'bookinfy_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax';
const otherCookie = 'analytics=example; Path=/';

async function listen(server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return server.address().port;
}

test('Next preserva o contrato de sessão e agenda da API Go', { timeout: 30_000 }, async (t) => {
  const requests = [];
  const mock = createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    requests.push({
      method: request.method,
      url: request.url,
      headers: request.headers,
      body: Buffer.concat(chunks).toString(),
    });
    response.setHeader('content-type', 'application/json');
    if (request.method === 'GET' && request.url === '/healthz') {
      response.end('{"ok":true}');
    } else if (request.method === 'POST' && request.url === session) {
      response.setHeader('set-cookie', [savedCookie, clearedLegacy, otherCookie]);
      response.end('{"ok":true}');
    } else if (request.method === 'DELETE' && request.url === session) {
      response.setHeader('set-cookie', [clearedSession, clearedLegacy, otherCookie]);
      response.end('{"ok":true}');
    } else if (
      request.url === session &&
      request.headers.cookie?.includes('igluu_session=fixture')
    ) {
      response.setHeader('set-cookie', savedCookie);
      response.end('[{"slug":"studio-aurora"}]');
    } else if (
      request.url === '/v1/panel/businesses/studio-aurora/access' &&
      request.headers.cookie === 'igluu_session=fixture'
    ) {
      response.end('{"role":"owner","staffEnabled":true,"hasStaff":false}');
    } else if (request.url === passwordRoute && request.method === 'POST') {
      response.setHeader('set-cookie', [savedCookie, otherCookie]);
      response.end('{"ok":true}');
    } else if (request.url === staffRoute && request.method === 'POST') {
      response.statusCode = 201;
      response.setHeader('set-cookie', savedCookie);
      response.end('{"ok":true}');
    } else if (request.url === ownAgenda && request.headers.cookie === 'igluu_session=fixture') {
      response.end('[{"customerName":"Cliente demonstração"}]');
    } else if (
      request.url === appointment &&
      request.method === 'PATCH' &&
      request.headers.cookie === 'igluu_session=fixture'
    ) {
      response.end('{"ok":true}');
    } else if (request.url === otherAgenda) {
      response.statusCode = 404;
      response.end('{"error":"Recurso não encontrado."}');
    } else if (request.url === ownAgenda + '&mode=unavailable') {
      response.statusCode = 503;
      response.setHeader('retry-after', '3');
      response.end('{"error":"Indisponível."}');
    } else {
      response.statusCode = 401;
      response.end('{"error":"Entre para consultar a agenda."}');
    }
  });
  const upstream = `http://127.0.0.1:${await listen(mock)}`;
  const free = createServer();
  const port = await listen(free);
  await new Promise((resolve) => free.close(resolve));
  const origin = `http://127.0.0.1:${port}`;

  const child = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)],
    {
      env: {
        ...process.env,
        IGLUU_API_URL: upstream,
        IGLUU_PUBLIC_ORIGIN: origin,
        IGLUU_API_PREVIEW_BYPASS: 'preview-fixture',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  const exited = once(child, 'exit');
  t.after(async () => {
    child.kill();
    await exited;
    mock.close();
    mock.closeAllConnections();
  });
  let output = '';
  child.stdout.on('data', (chunk) => (output += chunk));
  child.stderr.on('data', (chunk) => (output += chunk));
  let ready = false;
  for (let attempt = 0; attempt < 50 && child.exitCode === null; attempt++) {
    try {
      const response = await fetch(origin, {
        redirect: 'manual',
        signal: AbortSignal.timeout(500),
      });
      await response.arrayBuffer();
      ready = true;
      break;
    } catch {
      await delay(100);
    }
  }
  assert.ok(ready, `O servidor Next precisa de um build para o teste.\n${output}`);

  const entry = await fetch(origin, { redirect: 'manual' });
  assert.equal(entry.status, 307);
  assert.equal(entry.headers.get('location'), '/login');
  await entry.arrayBuffer();

  const entryPage = await fetch(origin + '/login');
  assert.equal(entryPage.status, 200);
  assert.match(await entryPage.text(), /Entrar no Igluu/);
  for (const path of ['/agendamento/cliente', '/empresas/studio-aurora/admin/login']) {
    const legacy = await fetch(origin + path, { redirect: 'manual' });
    assert.equal(legacy.status, 307);
    assert.equal(legacy.headers.get('location'), '/login');
  }

  for (const slug of ['studio-aurora', 'aurora-jardins']) {
    const site = await fetch(origin + '/empresas/' + slug);
    assert.equal(site.status, 200);
    const html = await site.text();
    assert.ok(html.includes(`href="mailto:${slug}@example.test"`));
    assert.doesNotMatch(html, /href="[^"]*\/(?:admin|agendamento)(?:[/"?]|$)/);
  }

  const health = await fetch(origin + '/api/healthz');
  assert.equal(health.status, 200);
  assert.equal(health.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await health.json(), { ok: true, api: 'ready' });
  assert.equal(requests.pop().headers['x-vercel-protection-bypass'], 'preview-fixture');

  const credentials = JSON.stringify({ email: 'owner@example.test', password: 'fixture-password' });
  const login = await fetch(origin + session, {
    method: 'POST',
    headers: {
      origin,
      'content-type': 'application/json',
      cookie: 'analytics=example; igluu_session=old; bookinfy_session=legacy',
      'x-vercel-protection-bypass': 'browser-fixture',
    },
    body: credentials,
  });
  assert.equal(login.status, 200);
  assert.deepEqual(await login.json(), { ok: true });
  assert.deepEqual(login.headers.getSetCookie(), [savedCookie, clearedLegacy]);
  assert.equal(login.headers.get('cache-control'), 'no-store');
  assert.equal(requests[0].body, credentials);
  assert.equal(requests[0].headers.cookie, 'igluu_session=old; bookinfy_session=legacy');
  assert.equal(requests[0].headers.host, new URL(upstream).host);
  assert.equal(requests[0].headers.origin, origin);
  assert.equal(requests[0].headers['x-vercel-protection-bypass'], 'preview-fixture');
  assert.equal(login.headers.get('x-vercel-protection-bypass'), null);

  const owner = { cookie: 'analytics=example; igluu_session=fixture' };
  const destination = await fetch(origin + '/login', { headers: owner, redirect: 'manual' });
  assert.equal(destination.headers.get('location'), '/empresas/studio-aurora/admin');
  const access = await fetch(origin + session, { headers: owner });
  assert.deepEqual(await access.json(), [{ slug: 'studio-aurora' }]);
  assert.deepEqual(access.headers.getSetCookie(), []);

  const panel = await fetch(origin + '/empresas/studio-aurora/admin', { headers: owner });
  assert.equal(panel.status, 200);
  const panelContent = await panel.text();
  assert.match(panelContent, /Agendamentos/);
  assert.match(panelContent, /Funcionários/);
  assert.match(panelContent, /Novo agendamento/);
  assert.equal(requests.at(-1).headers.cookie, 'igluu_session=fixture');
  assert.equal(requests.at(-1).headers['x-vercel-protection-bypass'], 'preview-fixture');

  const agenda = await fetch(origin + ownAgenda, { headers: owner });
  assert.deepEqual(await agenda.json(), [{ customerName: 'Cliente demonstração' }]);
  assert.equal(requests.at(-1).url, ownAgenda);
  assert.equal(requests.at(-1).headers.cookie, 'igluu_session=fixture');
  assert.equal((await fetch(origin + otherAgenda, { headers: owner })).status, 404);
  assert.equal((await fetch(origin + ownAgenda)).status, 401);

  const edited = await fetch(origin + appointment, {
    method: 'PATCH',
    headers: { ...owner, origin, 'content-type': 'application/json' },
    body: '{"action":"cancel"}',
  });
  assert.equal(edited.status, 200);
  assert.equal(requests.at(-1).method, 'PATCH');
  assert.equal(requests.at(-1).body, '{"action":"cancel"}');

  const staff = await fetch(origin + staffRoute, {
    method: 'POST',
    headers: { ...owner, origin, 'content-type': 'application/json' },
    body: '{"name":"Funcionário de teste"}',
  });
  assert.equal(staff.status, 201);
  assert.deepEqual(staff.headers.getSetCookie(), []);
  assert.equal(requests.at(-1).headers.cookie, 'igluu_session=fixture');
  assert.equal(requests.at(-1).headers.origin, origin);
  assert.equal(requests.at(-1).body, '{"name":"Funcionário de teste"}');
  assert.equal(
    (
      await fetch(origin + staffRoute, {
        method: 'POST',
        headers: { ...owner, origin: 'https://example.test' },
      })
    ).status,
    403,
  );
  const changedPassword = await fetch(origin + passwordRoute, {
    method: 'POST',
    headers: { ...owner, origin, 'content-type': 'application/json' },
    body: '{"password":"senha-ficticia"}',
  });
  assert.equal(changedPassword.status, 200);
  assert.deepEqual(changedPassword.headers.getSetCookie(), [savedCookie]);

  const logout = await fetch(origin + session, {
    method: 'DELETE',
    headers: { origin, cookie: 'igluu_session=fixture; bookinfy_session=legacy; theme=dark' },
  });
  assert.equal(logout.status, 200);
  assert.deepEqual(logout.headers.getSetCookie(), [clearedSession, clearedLegacy]);
  assert.equal(requests.at(-1).headers.cookie, 'igluu_session=fixture; bookinfy_session=legacy');

  const received = requests.length;
  const refused = await fetch(origin + session, {
    method: 'DELETE',
    headers: { origin: 'https://example.test' },
  });
  assert.equal(refused.status, 403);
  assert.equal(requests.length, received);

  const unavailable = await fetch(origin + ownAgenda + '&mode=unavailable');
  assert.equal(unavailable.status, 503);
  assert.equal(unavailable.headers.get('retry-after'), '3');
  await new Promise((resolve) => {
    mock.close(resolve);
    mock.closeAllConnections();
  });
  const unavailableHealth = await fetch(origin + '/api/healthz');
  assert.equal(unavailableHealth.status, 503);
  assert.deepEqual(await unavailableHealth.json(), { ok: false, api: 'unavailable' });
  const disconnected = await fetch(origin + session);
  assert.equal(disconnected.status, 502);
  assert.equal(disconnected.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await disconnected.json(), { error: 'Não foi possível consultar a API.' });
});
