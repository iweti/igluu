import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { preview } from "astro";

async function startUpstream(name) {
  const server = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    response.setHeader("content-type", "application/json");
    if (request.url === "/v1/session")
      response.setHeader("set-cookie", [
        "igluu_session=current",
        "bookinfy_session=old",
      ]);
    response.end(
      JSON.stringify({
        name,
        method: request.method,
        path: request.url,
        host: request.headers.host,
        origin: request.headers.origin,
        cookie: request.headers.cookie,
        body,
      }),
    );
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}

const next = await startUpstream("Next");
const go = await startUpstream("Go");
let astro;
try {
  process.env.IGLUU_PREVIEW_NEXT_URL = next.url;
  process.env.IGLUU_PREVIEW_GO_URL = go.url;
  astro = await preview({ server: { host: "127.0.0.1", port: 0 } });
  const origin = `http://127.0.0.1:${astro.port}`;
  for (const [path, target] of [
    ["/empresas/aurora-jardins/admin", "Next"],
    ["/agendamento", "Next"],
    ["/agendamento/cliente", "Next"],
    ["/agendamento/prestador", "Next"],
    ["/_next/static/example.js", "Next"],
    ["/assets/aurora-jardins.webp", "Next"],
    ["/v1/owner/businesses/aurora-jardins/agenda?date=2026-12-08", "Next"],
    ["/v1/session/password", "Next"],
    ["/v1/owner/businesses/aurora-jardins/staff", "Next"],
    ["/v1/owner/businesses/aurora-jardins/appointments", "Next"],
    ["/v1/owner/businesses/aurora-jardins/slots?service=demo", "Next"],
    ["/v1/public/businesses/aurora-jardins/slots?service=demo", "Go"],
    ["/healthz", "Go"],
  ]) {
    const response = await fetch(origin + path);
    const body = await response.json();
    assert.equal(body.name, target, path);
    assert.equal(body.path, path);
  }
  const session = await fetch(origin + "/v1/session", {
    method: "POST",
    headers: {
      origin,
      cookie: "igluu_session=previous",
      "content-type": "application/json",
    },
    body: '{"email":"owner@example.test"}',
  });
  assert.deepEqual(await session.json(), {
    name: "Next",
    method: "POST",
    path: "/v1/session",
    host: new URL(origin).host,
    origin,
    cookie: "igluu_session=previous",
    body: '{"email":"owner@example.test"}',
  });
  assert.deepEqual(session.headers.getSetCookie(), [
    "igluu_session=current",
    "bookinfy_session=old",
  ]);
  assert.match(await (await fetch(origin + "/")).text(), /Acessar o agendamento/);
  assert.match(
    (await fetch(origin + "/assets/igluu.svg")).headers.get("content-type"),
    /image\/svg/,
  );
  assert.equal((await fetch(origin + "/v1/session/extra")).status, 404);
  console.log(
    "Contrato de roteamento e preservação da origem do preview Astro passou.",
  );
} finally {
  await astro?.stop();
  next.server.closeAllConnections();
  go.server.closeAllConnections();
  next.server.close();
  go.server.close();
}
