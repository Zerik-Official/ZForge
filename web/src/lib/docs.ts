/**
 * The documentation of the repository (`docs/en` and `docs/es`), bundled at build time so the
 * site always shows the same text as GitHub.
 */

import type { Lang } from "./i18n";

/** Markdown of every page, loaded on demand and keyed by its path. */
const SOURCES = import.meta.glob("../../../docs/{en,es}/*.md", { query: "?raw", import: "default" }) as Record<
  string,
  () => Promise<string>
>;

/** Images of the documentation bundled by Vite, keyed by their path. */
const IMAGES = import.meta.glob("../../../docs/{en,es}/assets/*.{png,jpg,webp}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

/** A page of the documentation and the group it is listed under. */
export interface DocPage {
  /** File name without `.md`. */
  slug: string;
  /** `using` for guides, `inside` for how the launcher works. */
  group: "using" | "inside";
}

/** Pages in reading order, the same order as `docs/README.md`. */
export const DOC_PAGES: DocPage[] = [
  { slug: "index", group: "using" },
  { slug: "getting-started", group: "using" },
  { slug: "games", group: "using" },
  { slug: "accounts", group: "using" },
  { slug: "addons", group: "using" },
  { slug: "rich-presence", group: "using" },
  { slug: "notifications", group: "using" },
  { slug: "settings", group: "using" },
  { slug: "themes", group: "using" },
  { slug: "architecture", group: "inside" },
  { slug: "security", group: "inside" },
  { slug: "development", group: "inside" },
  { slug: "glossary", group: "inside" },
];

/** Titles of the pages, taken from the first heading of each file. */
export const DOC_TITLES: Record<Lang, Record<string, string>> = {
  en: {
    index: "Overview",
    "getting-started": "Getting started",
    games: "Games",
    accounts: "Accounts",
    addons: "Addons",
    "rich-presence": "Rich Presence",
    notifications: "Notifications",
    settings: "Settings",
    themes: "Themes",
    architecture: "Architecture",
    security: "Security",
    development: "Development",
    glossary: "Glossary",
  },
  es: {
    index: "Introducción",
    "getting-started": "Primeros pasos",
    games: "Juegos",
    accounts: "Cuentas",
    addons: "Addons",
    "rich-presence": "Rich Presence",
    notifications: "Notificaciones",
    settings: "Ajustes",
    themes: "Temas",
    architecture: "Arquitectura",
    security: "Seguridad",
    development: "Desarrollo",
    glossary: "Glosario",
  },
};

/**
 * Markdown of a page.
 *
 * @param lang - Language of the page.
 * @param slug - File name without `.md`.
 * @returns The Markdown, or `null` when the page does not exist.
 */
export async function loadDoc(lang: Lang, slug: string): Promise<string | null> {
  const load = SOURCES[`../../../docs/${lang}/${slug}.md`];
  return load ? load() : null;
}

/**
 * Address of an image referenced by a page.
 *
 * @param lang - Language of the page.
 * @param src - Relative path as written in the Markdown, such as `assets/home.png`.
 * @returns The bundled address, or `null` when the image is not in the docs.
 */
export function docImage(lang: Lang, src: string): string | null {
  const clean = src.replace(/^\.\//, "");
  return IMAGES[`../../../docs/${lang}/${clean}`] ?? null;
}

/**
 * Address of a screenshot of the launcher.
 *
 * @param lang - Language of the launcher in the screenshot.
 * @param name - File name in `docs/<lang>/assets` without extension.
 * @returns The bundled address, or an empty text when it does not exist.
 */
export function screenshot(lang: Lang, name: string): string {
  return IMAGES[`../../../docs/${lang}/assets/${name}.png`] ?? "";
}

/**
 * Path in the repository of a page, for the edit link.
 *
 * @param lang - Language of the page.
 * @param slug - File name without `.md`.
 * @returns A path such as `docs/es/games.md`.
 */
export function docPath(lang: Lang, slug: string): string {
  return `docs/${lang}/${slug}.md`;
}

/**
 * Route of a page inside the site.
 *
 * @param lang - Language of the page.
 * @param slug - File name without `.md`; `index` is the root of the language.
 * @returns A route such as `/docs/es` or `/docs/es/games`.
 */
export function docRoute(lang: Lang, slug: string): string {
  return slug === "index" ? `/docs/${lang}` : `/docs/${lang}/${slug}`;
}
