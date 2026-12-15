import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const web = join(root, "apps/web");
const cli = join(web, "node_modules/next/dist/bin/next");
const webPort = 3000;
const port = 5432;
const project = "igluu-dev";
const database = process.env.IGLUU_POSTGRES_DB || "igluu";
const user = process.env.IGLUU_POSTGRES_USER || "igluu";
const password = process.env.IGLUU_POSTGRES_PASSWORD || "igluu-local-db";
const ownerPassword = "igluu-demo-local";
const webOrigin = `http://127.0.0.1:${webPort}`;

const commonEnv = Object.fromEntries(
  Object.entries(process.env).filter(
    ([name]) =>
      !(
        /^(?:IGLUU|BOOKINFY)_(?:DATABASE_URL|TEST_DATABASE_URL|OWNER_PASSWORD|POSTGRES_.*)$/.test(
          name,
        ) || ["DATABASE_URL", "PGPASSWORD", "POSTGRES_PASSWORD"].includes(name)
      ),
  ),
);
const composeEnv = {
  IGLUU_POSTGRES_DB: database,
  IGLUU_POSTGRES_USER: user,
  IGLUU_POSTGRES_PASSWORD: password,
  IGLUU_POSTGRES_VOLUME: `${project}_igluu-db`,
  IGLUU_POSTGRES_EXTERNAL_VOLUME: "false",
};
const databaseEnv = {
  IGLUU_DATABASE_URL: `postgres://${encodeURIComponent(user)}:${encodeURIComponent(password)}@127.0.0.1:${port}/${encodeURIComponent(database)}?sslmode=disable`,
};
const apiEnv = {
  ...databaseEnv,
  IGLUU_LISTEN_ADDR: "127.0.0.1:8080",
  IGLUU_COOKIE_SECURE: "false",
  IGLUU_PUBLIC_ORIGIN: "",
};

const sites = [
  {
    slug: "studio-aurora",
    name: "Studio Aurora",
    email: "studio-aurora@example.test",
    closesAt: 1140,
    service: "Corte de cabelo",
    professional: "Alex Silva",
  },
  {
    slug: "aurora-jardins",
    name: "Aurora Jardins",
    email: "aurora-jardins@example.test",
    closesAt: 1080,
    service: "Corte e finalização",
    professional: "Beatriz Lima",
  },
];

const children = new Set();
let interrupted = false;

function stopChildren() {
  for (const child of children) child.kill("SIGTERM");
}

for (const [signal, code] of [
  ["SIGINT", 130],
  ["SIGTERM", 143],
]) {
  process.on(signal, () => {
    interrupted = true;
    process.exitCode = code;
    stopChildren();
  });
}

function run(
  command,
  args,
  { cwd = root, input, capture = false, extraEnv } = {},
) {
  if (interrupted) return Promise.reject(new Error("Execução interrompida."));

  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      env: { ...commonEnv, ...extraEnv },
      stdio: [
        input === undefined ? "inherit" : "pipe",
        capture ? "pipe" : "inherit",
        "inherit",
      ],
    });
    children.add(child);
    let output = "";
    child.stdout?.setEncoding("utf8").on("data", (chunk) => {
      output += chunk;
    });
    child.once("error", (error) => {
      reject(
        error.code === "ENOENT"
          ? new Error(
              `Instale o comando ${command} para executar o ambiente local.`,
            )
          : error,
      );
    });
    child.once("close", (code, signal) => {
      children.delete(child);
      if (code === 0) resolve(output);
      else
        reject(
          new Error(
            `${command} encerrou com ${signal ? `o sinal ${signal}` : `o código ${code}`}.`,
          ),
        );
    });
    if (child.stdin) {
      child.stdin.once("error", reject);
      child.stdin.end(input);
    }
  });
}

function compose(args, options) {
  return run(
    "docker",
    ["compose", "-p", project, "-f", "backend/compose.yaml", ...args],
    { ...options, extraEnv: composeEnv },
  );
}

async function setup(binary, selectedSites) {
  const slugs = await compose(
    [
      "exec",
      "-T",
      "db",
      "psql",
      "-XtA",
      "-U",
      user,
      "-d",
      database,
      "-c",
      "SELECT slug FROM businesses",
    ],
    { capture: true },
  );
  const existing = new Set(slugs.trim().split("\n"));

  for (const site of selectedSites) {
    if (existing.has(site.slug)) {
      console.log(`${site.name} já está provisionado.`);
      continue;
    }
    await run(binary, ["provision"], {
      input: JSON.stringify({
        business: {
          slug: site.slug,
          name: site.name,
          address: "Rua de Exemplo",
          city: "São Paulo",
          opensAt: 540,
          closesAt: site.closesAt,
          weekdays: [1, 2, 3, 4, 5, 6],
        },
        ownerEmail: site.email,
        services: [
          {
            key: "principal",
            name: site.service,
            duration: 30,
            priceCents: 5000,
          },
        ],
        professionals: [
          { name: site.professional, serviceKeys: ["principal"] },
        ],
      }),
      extraEnv: { ...databaseEnv, IGLUU_OWNER_PASSWORD: ownerPassword },
    });
    console.log(`${site.name} provisionado.`);
  }
}

async function serveWeb(selectedSites, site, binary) {
  if (!existsSync(cli)) await run("npm", ["ci"], { cwd: web });

  console.log(`Agendamento Igluu | ${webOrigin}`);
  for (const { slug, name } of selectedSites) {
    const url = `${webOrigin}/empresas/${slug}`;
    console.log(`${name} | ${url} | painel ${url}/admin`);
  }

  const apps = [
    run(
      process.execPath,
      [cli, "dev", "--hostname", "127.0.0.1", "--port", String(webPort)],
      {
        cwd: web,
        extraEnv: {
          IGLUU_DEV_SITE: site || "",
          ...(binary
            ? {
                IGLUU_API_URL: "http://127.0.0.1:8080",
                IGLUU_PUBLIC_ORIGIN: "",
              }
            : {}),
        },
      },
    ),
  ];
  if (binary) apps.push(run(binary, ["serve"], { extraEnv: apiEnv }));
  try {
    await Promise.race(apps);
  } finally {
    stopChildren();
    await Promise.allSettled(apps);
  }
}

async function main(action) {
  if (action === "stop-db") {
    await compose(["stop", "db"]);
    return;
  }

  const site = action === "backend" ? undefined : process.env.SITE;
  const selectedSites = site
    ? sites.filter(({ slug }) => slug === site)
    : sites;
  if (selectedSites.length === 0) {
    throw new Error(
      `SITE deve ser ${sites.map(({ slug }) => slug).join(" ou ")}.`,
    );
  }

  if (action === "web") {
    await serveWeb(selectedSites, site);
    return;
  }

  await compose(["up", "-d", "--wait", "db"]);
  const buildDir = await mkdtemp(join(tmpdir(), "igluu-dev-"));
  const binary = join(
    buildDir,
    process.platform === "win32" ? "igluu.exe" : "igluu",
  );
  try {
    await run("go", ["build", "-o", binary, "./cmd/main"], {
      cwd: join(root, "backend"),
    });
    await run(binary, ["migrate"], { extraEnv: databaseEnv });
    if (action === "setup") await setup(binary, selectedSites);
    else if (action === "backend")
      await run(binary, ["serve"], { extraEnv: apiEnv });
    else await serveWeb(selectedSites, site, binary);
  } finally {
    await rm(buildDir, { recursive: true, force: true });
  }
}

try {
  await main(process.argv[2]);
} catch (error) {
  if (!interrupted) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
