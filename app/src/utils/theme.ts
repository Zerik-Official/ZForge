/**
 * Apply a theme to the document: color and size tokens, fonts, text families, the styles
 * of the named elements, `theme.css` and the text overrides.
 */

import type { CSSProperties } from "react";
import { setThemeTexts, type Locale } from "@/locales/i18n";
import type { ThemeFrame, ThemeImage, ThemeManifest } from "@/types/domains/theme";
import { toDisplaySrc } from "./asset";
import { elementsCss, themeCss } from "./themeStyles";

/** Id of the `<style>` element that holds the element styles and `theme.css`. */
const STYLE_ID = "zf-theme";

const appliedProperties = new Set<string>();
const loadedFonts: FontFace[] = [];

function setProperty(name: string, value: string) {
  document.documentElement.style.setProperty(name, value);
  appliedProperties.add(name);
}

function family(name: string): string {
  return `"${name}", system-ui, sans-serif`;
}

function setStyleSheet(css: string | null) {
  const current = document.getElementById(STYLE_ID);
  if (!css) {
    current?.remove();
    return;
  }
  const style = current ?? document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = css;
  if (!current) document.head.appendChild(style);
}

/** Replace the applied theme; `null` restores the built-in look. */
export async function applyTheme(theme: ThemeManifest | null): Promise<void> {
  for (const name of appliedProperties) document.documentElement.style.removeProperty(name);
  appliedProperties.clear();
  for (const font of loadedFonts.splice(0)) document.fonts.delete(font);
  setStyleSheet(null);
  setThemeTexts(null);
  if (!theme) return;

  for (const [token, value] of Object.entries(theme.colors)) setProperty(`--${token}`, value);
  for (const [token, value] of Object.entries(theme.tokens ?? {})) setProperty(`--${token}`, value);
  const css = [elementsCss(theme.elements ?? {}, toDisplaySrc), theme.css ? themeCss(theme.css, theme.cssFiles ?? {}, toDisplaySrc) : ""]
    .filter(Boolean)
    .join("\n\n");
  setStyleSheet(css || null);
  setThemeTexts((theme.texts ?? {}) as Partial<Record<Locale, Record<string, string>>>);
  await Promise.all(
    theme.fonts.map(async (font) => {
      try {
        const face = new FontFace(font.family, `url("${toDisplaySrc(font.file)}")`);
        await face.load();
        document.fonts.add(face);
        loadedFonts.push(face);
      } catch (error) {
        console.error(`Could not load the theme font ${font.family}`, error);
      }
    }),
  );
  if (theme.typography.body) setProperty("--font-body", family(theme.typography.body));
  if (theme.typography.heading) setProperty("--font-heading", family(theme.typography.heading));
}

/** CSS that draws an image stretched to its box. */
export function imageStyle(image: ThemeImage, width: number, height: number): CSSProperties {
  return {
    width: image.width ?? width,
    height: image.height ?? height,
    backgroundImage: `url("${toDisplaySrc(image.file)}")`,
    backgroundSize: "100% 100%",
    backgroundRepeat: "no-repeat",
  };
}

/** CSS that draws a nine-slice frame around a box. */
export function frameStyle(frame: ThemeFrame): CSSProperties {
  const [top, right, bottom, left] = frame.slice;
  const border = frame.border ?? frame.slice;
  return {
    borderStyle: "solid",
    borderColor: "transparent",
    borderWidth: border.map((width) => `${width}px`).join(" "),
    borderImageSource: `url("${toDisplaySrc(frame.file)}")`,
    borderImageSlice: `${top} ${right} ${bottom} ${left}${frame.fill ? " fill" : ""}`,
    borderImageRepeat: "stretch",
    borderRadius: 0,
    backgroundColor: "transparent",
  };
}
