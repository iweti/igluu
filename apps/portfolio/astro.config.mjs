import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

const site = process.env.SITE_URL;

export default defineConfig({
  site,
  output: "static",
  devToolbar: { enabled: false },
  integrations: site
    ? [sitemap({ filter: (page) => new URL(page).pathname === "/" })]
    : [],
  vite: { plugins: [tailwindcss()] },
});
