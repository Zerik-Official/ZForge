/**
 * Release notes of the repository (`docs/releases/en` and `docs/releases/es`), bundled at
 * build time so each release reads in the language of the site. GitHub keeps the English
 * copy followed by the list of pull requests.
 */

import type { Lang } from "./i18n";

/** Markdown of every release note, keyed by its path. */
const NOTES = import.meta.glob("../../../docs/releases/{en,es}/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

/**
 * Notes of a release in a language.
 *
 * @param lang - Language of the site.
 * @param tag - Tag of the release, such as `v0.0.1`.
 * @returns The Markdown, or `null` when the repository has no notes for that tag.
 */
export function releaseNotes(lang: Lang, tag: string): string | null {
  return NOTES[`../../../docs/releases/${lang}/${tag}.md`] ?? null;
}
