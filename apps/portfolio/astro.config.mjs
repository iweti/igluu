import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

const site = process.env.SITE_URL;

// Local preview of the shared public origin. Keep the original Host for session writes.
const next = process.env.IGLUU_PREVIEW_NEXT_URL || "http://127.0.0.1:3000";
const go = process.env.IGLUU_PREVIEW_GO_URL || "http://127.0.0.1:8080";
const webTarget = { target: next, changeOrigin: false };
const apiTarget = { target: go, changeOrigin: false };
const webSiteUrl = process.env.WEB_SITE_URL;
const externalCompanies = [
  process.env.STUDIO_AURORA_URL && "studio-aurora",
  process.env.AURORA_JARDINS_URL && "aurora-jardins",
].filter(Boolean);
const companyProxy = externalCompanies.length
  ? `^/empresas(?!/(?:${externalCompanies.join("|")})/?(?:[?]|$))(?:/|[?]|$)`
  : "^/empresas(?:/|[?]|$)";
const proxy = {
  ...(webSiteUrl ? {} : { [companyProxy]: webTarget }),
  ...(process.env.PLATFORM_URL || webSiteUrl
    ? {}
    : { "^/(?:agendamento|login|senha)(?:/|[?]|$)": webTarget }),
  "^/_next/": { ...webTarget, ws: true },
  "^/assets/(?:studio-aurora|aurora-jardins)\\.webp(?:[?]|$)": webTarget,
  "^/v1/session(?:/password)?(?:[?]|$)": webTarget,
  "^/v1/owner/businesses/[^/?]+/(?:agenda|staff|appointments(?:/[^/?]+)?|slots|schedule)(?:[?]|$)": webTarget,
  "^/v1/public(?:/|[?]|$)": apiTarget,
  "^/healthz(?:[?]|$)": apiTarget,
};

export default defineConfig({
  site,
  output: "static",
  devToolbar: { enabled: false },
  integrations: site
    ? [sitemap({ filter: (page) => ["/", "/demonstracoes/"].includes(new URL(page).pathname) })]
    : [],
  vite: {
    plugins: [tailwindcss()],
    server: { proxy, cors: false },
    preview: { proxy, cors: false },
  },
});
