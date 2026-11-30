/** Home of the launcher with each expansion, captured for the site in both languages. */

import type { Lang } from "./i18n";

/** Home screenshots bundled by Vite, keyed by their path. */
const HOMES = import.meta.glob("../assets/screens/home-*.webp", { eager: true, query: "?url", import: "default" }) as Record<
  string,
  string
>;

/** Expansions the launcher supports. */
export type Expansion = "wotlk" | "tbc" | "classic";

/** Each expansion with its full name and the short label of its chip. */
export const EXPANSIONS: { id: Expansion; name: string; short: string }[] = [
  { id: "wotlk", name: "Wrath of the Lich King", short: "WotLK 3.3.5a" },
  { id: "tbc", name: "The Burning Crusade", short: "TBC 2.4.3" },
  { id: "classic", name: "World of Warcraft Classic", short: "Classic 1.12" },
];

/**
 * Screenshot of the launcher home with an expansion selected.
 *
 * @param lang - Language of the launcher in the screenshot.
 * @param expansion - Expansion shown.
 * @returns Address of the image.
 */
export function homeScreen(lang: Lang, expansion: Expansion): string {
  return HOMES[`../assets/screens/home-${expansion}.${lang}.webp`] ?? "";
}
