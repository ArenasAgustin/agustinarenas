import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  output: "static",
  site: "https://agustinarenas.vercel.app",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  build: {
    // The CSP in vercel.json blocks inline <style> elements.
    inlineStylesheets: "never",
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      // 404 and the CV (a noindex page used only to generate the PDF) stay out of the sitemap.
      filter: (page) => !/\/(404|cv)\/?$/.test(page),
      changefreq: 'weekly',
      priority: 0.7,
      i18n: {
        defaultLocale: "en",
        locales: {
          en: "en",
          es: "es",
        },
      },
    }),
  ],
});
