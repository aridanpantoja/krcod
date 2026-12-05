import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://krcod.com",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "auto" },
  compressHTML: true,
  integrations: [
    preact(),
    sitemap({
      filter: (p) => !p.includes("/404"),
      i18n: { defaultLocale: "pt", locales: { pt: "pt-BR", en: "en" } },
      changefreq: "monthly",
      lastmod: new Date(),
      serialize: (i) => ({ ...i, priority: i.url === "https://krcod.com/" ? 1 : 0.8 }),
    }),
  ],
});
