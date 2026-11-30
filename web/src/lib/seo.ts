/**
 * Title, description and social card of each route. The static values in `index.html` serve
 * crawlers that do not run scripts; these keep them in step with the page being read.
 */

import { useEffect } from "react";
import type { Lang } from "./i18n";

/** Public address of the site on GitHub Pages, without the trailing slash. */
export const SITE_URL = "https://zerik-official.github.io/ZForge";

/** Name added after the title of every page except the home. */
const SITE_NAME = "ZForge";

/** Open Graph locale of each language of the site. */
const OG_LOCALES: Record<Lang, string> = { en: "en_US", es: "es_ES" };

/** What a route says about itself to search engines and link previews. */
export interface PageMeta {
  /** Title of the page; the home passes the full title, the rest get " · ZForge" appended. */
  title: string;
  /** One or two sentences that summarize the page. */
  description: string;
  /** Path after the base, such as `/releases` or `/docs/es/games`. */
  path: string;
  /** Language the page is written in. */
  lang: Lang;
  /** Pass `true` for pages that should not be indexed, such as the not found page. */
  noIndex?: boolean;
}

/**
 * Creates or updates a `<meta>` element of the document head.
 *
 * @param attribute - Attribute that identifies the element, `name` or `property`.
 * @param key - Value of that attribute, such as `description` or `og:title`.
 * @param content - New content of the element.
 */
function setMeta(attribute: "name" | "property", key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = content;
}

/**
 * Points the canonical link of the document head to an address.
 *
 * @param href - Absolute address of the page.
 */
function setCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.append(link);
  }
  link.href = href;
}

/**
 * Keeps the document title, the description, the canonical address and the social card in
 * step with the current page.
 *
 * @param meta - What the page says about itself; pass `null` while it is still loading.
 */
export function usePageMeta(meta: PageMeta | null): void {
  const title = meta?.title;
  const description = meta?.description;
  const path = meta?.path;
  const lang = meta?.lang;
  const noIndex = meta?.noIndex ?? false;

  useEffect(() => {
    if (title === undefined || description === undefined || path === undefined || lang === undefined) return;
    const fullTitle = path === "/" ? title : `${title} · ${SITE_NAME}`;
    const url = `${SITE_URL}${path === "/" ? "/" : path}`;

    document.title = fullTitle;
    setCanonical(url);
    setMeta("name", "description", description);
    setMeta("name", "robots", noIndex ? "noindex, follow" : "index, follow");
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:locale", OG_LOCALES[lang]);
    setMeta("property", "og:locale:alternate", OG_LOCALES[lang === "en" ? "es" : "en"]);
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", description);
  }, [title, description, path, lang, noIndex]);
}
