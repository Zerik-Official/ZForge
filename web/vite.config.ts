import { copyFileSync, readdirSync, writeFileSync } from "fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "path";

/** Public address of the site on GitHub Pages, without the trailing slash. */
const SITE_URL = "https://zerik-official.github.io/ZForge";
/** Languages of the documentation, each one a folder under `docs/`. */
const DOC_LANGS = ["en", "es"] as const;

/**
 * GitHub Pages serves `404.html` for unknown paths, so a copy of `index.html` lets the router
 * open deep links such as `/docs/es/games`.
 *
 * @returns The Vite plugin that writes `dist/404.html` after the bundle.
 */
function spaFallback(): Plugin {
  return {
    name: "spa-fallback",
    apply: "build",
    closeBundle() {
      const dist = resolve(import.meta.dirname, "dist");
      copyFileSync(resolve(dist, "index.html"), resolve(dist, "404.html"));
    },
  };
}

/**
 * Route of a documentation page inside the site.
 *
 * @param lang - Language folder of the page.
 * @param slug - File name of the page without `.md`.
 * @returns The path after the base, such as `/docs/es/games`.
 */
function docRoute(lang: string, slug: string): string {
  return slug === "index" ? `/docs/${lang}` : `/docs/${lang}/${slug}`;
}

/**
 * Writes `dist/sitemap.xml` with the home, the releases, the theme editor and every documentation
 * page found in `docs/<lang>`, linking each page to its translation with `hreflang`.
 *
 * @returns The Vite plugin that writes the sitemap after the bundle.
 */
function sitemap(): Plugin {
  return {
    name: "sitemap",
    apply: "build",
    closeBundle() {
      const docs = resolve(import.meta.dirname, "..", "docs");
      const slugs = readdirSync(resolve(docs, "en"))
        .filter((file) => file.endsWith(".md"))
        .map((file) => file.slice(0, -3));

      const entries = [
        `  <url><loc>${SITE_URL}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
        `  <url><loc>${SITE_URL}/releases</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`,
        `  <url><loc>${SITE_URL}/theme-editor</loc><changefreq>monthly</changefreq><priority>0.6</priority></url>`,
      ];
      for (const slug of slugs) {
        const alternates = DOC_LANGS.map(
          (lang) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${SITE_URL}${docRoute(lang, slug)}"/>`,
        ).join("");
        for (const lang of DOC_LANGS) {
          entries.push(
            `  <url><loc>${SITE_URL}${docRoute(lang, slug)}</loc>${alternates}<changefreq>monthly</changefreq><priority>${slug === "index" ? "0.7" : "0.6"}</priority></url>`,
          );
        }
      }

      const xml = [
        `<?xml version="1.0" encoding="UTF-8"?>`,
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">`,
        ...entries,
        `</urlset>`,
        ``,
      ].join("\n");
      writeFileSync(resolve(import.meta.dirname, "dist", "sitemap.xml"), xml);
    },
  };
}

// The site is published on GitHub Pages under /ZForge/ and reads the documentation and the
// launcher screenshots straight from ../docs, so they are never copied.
export default defineConfig({
  base: "/ZForge/",
  plugins: [react(), tailwindcss(), spaFallback(), sitemap()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "src"),
    },
  },
  server: {
    port: 5180,
    strictPort: true,
    fs: { allow: [resolve(import.meta.dirname, "..")] },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    // Mermaid's layout engines are large but load only when a docs page draws a diagram.
    chunkSizeWarningLimit: 1600,
  },
});
