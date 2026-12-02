/**
 * Turns the element styles of a theme into CSS for the named elements (`[data-zf="…"]`), the
 * same way the launcher does, so the preview shows what the launcher will draw. Theme files
 * are passed through `resolve`, which gives the address the preview loads them from.
 */

import type { ElementState } from "./schema";
import type { ElementLook, ElementStyle, ThemeFrame } from "./types";

/** Turns a path inside the theme into an address the preview can load. */
export type ResolveFile = (path: string) => string | null;

const STATE_SELECTORS: Record<ElementState, string[]> = {
  hover: [":hover:not(:disabled)"],
  active: [":active:not(:disabled)"],
  selected: ['[data-selected="true"]', '[aria-current="page"]'],
  disabled: [":disabled", '[aria-disabled="true"]'],
  focus: [":focus-visible"],
};

/** Order in which state rules are written, so later states win over earlier ones. */
const STATE_ORDER: ElementState[] = ["selected", "hover", "focus", "active", "disabled"];

function url(resolve: ResolveFile, path: string): string | null {
  const address = resolve(path);
  return address ? `url("${address.replaceAll('"', "%22")}")` : null;
}

function frameDeclarations(frame: ThemeFrame, resolve: ResolveFile): string[] {
  const source = url(resolve, frame.file);
  if (!source) return [];
  const [top, right, bottom, left] = frame.slice;
  const border = frame.border ?? frame.slice;
  return [
    "border-style: solid",
    "border-color: transparent",
    `border-width: ${border.map((width) => `${width}px`).join(" ")}`,
    `border-image-source: ${source}`,
    `border-image-slice: ${top} ${right} ${bottom} ${left}${frame.fill === false ? "" : " fill"}`,
    "border-image-repeat: stretch",
  ];
}

/** CSS declarations of one look, without the braces. */
export function lookDeclarations(look: ElementLook, resolve: ResolveFile): string[] {
  const declarations: string[] = [];
  const add = (property: string, value: string | null | undefined) => {
    if (value) declarations.push(`${property}: ${value}`);
  };
  const background = look.background;
  if (background?.color) add("background", background.color);
  if (background?.image) {
    const source = url(resolve, background.image.file);
    if (source) {
      declarations.push(`background-image: ${source}`);
      add("background-size", background.image.size ?? "cover");
      add("background-position", background.image.position ?? "center");
      add("background-repeat", background.image.repeat ?? "no-repeat");
    }
  }
  if (background?.frame) {
    const frame = frameDeclarations(background.frame, resolve);
    declarations.push(...frame);
    if (frame.length && !background.color && !background.image) declarations.push("background: transparent");
  }
  add("color", look.color);
  add("border", look.border);
  add("border-radius", look.radius);
  add("padding", look.padding);
  add("opacity", look.opacity);
  if (look.fontFamily) declarations.push(`font-family: "${look.fontFamily}", system-ui, sans-serif`);
  add("font-size", look.fontSize);
  add("font-weight", look.fontWeight);
  add("letter-spacing", look.letterSpacing);
  add("text-transform", look.textTransform);
  add("box-shadow", look.shadow);
  add("text-shadow", look.textShadow);
  add("filter", look.filter);
  if (look.backdropBlur) declarations.push(`backdrop-filter: blur(${look.backdropBlur})`);
  add("transform", look.transform);
  add("transition", look.transition);
  add("animation", look.animation);
  add("cursor", look.cursor);
  if (look.image) {
    const source = url(resolve, look.image.file);
    if (source) declarations.push(`content: ${source}`);
    if (look.image.width) declarations.push(`width: ${look.image.width}px`);
    if (look.image.height) declarations.push(`height: ${look.image.height}px`);
  }
  if (look.hidden) declarations.push("display: none");
  return declarations;
}

function rule(selectors: string[], declarations: string[]): string {
  return declarations.length ? `${selectors.join(",\n")} {\n  ${declarations.join(";\n  ")};\n}` : "";
}

/** Selector of a named element. */
export function elementSelector(name: string): string {
  return `[data-zf="${name}"]`;
}

/** CSS of every named element of a theme, with its states and variants. */
export function elementsCss(elements: Record<string, ElementStyle>, resolve: ResolveFile): string {
  const rules: string[] = [];
  for (const [name, style] of Object.entries(elements)) {
    const base = elementSelector(name);
    rules.push(rule([base], lookDeclarations(style, resolve)));
    for (const state of STATE_ORDER) {
      const look = style.states?.[state];
      if (look) rules.push(rule(STATE_SELECTORS[state].map((suffix) => `${base}${suffix}`), lookDeclarations(look, resolve)));
    }
    for (const [variant, look] of Object.entries(style.variants ?? {})) {
      rules.push(rule([`${base}[data-zf-variant~="${variant}"]`], lookDeclarations(look, resolve)));
    }
  }
  return rules.filter(Boolean).join("\n\n");
}

/**
 * `theme.css` ready for the preview: each relative `url()` points at the theme file, and
 * `:root` becomes the preview host, which holds the tokens there.
 */
export function previewThemeCss(css: string, resolve: ResolveFile): string {
  return css
    .replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (match, _quote: string, path: string) => url(resolve, path.trim()) ?? match)
    .replace(/(^|[\s}]):root\b/g, "$1:host");
}

/** Whether a look sets anything. */
export function isEmptyLook(look: ElementStyle | undefined): boolean {
  if (!look) return true;
  return Object.entries(look).every(([key, value]) => {
    if (key === "states" || key === "variants") return !value || Object.keys(value as object).length === 0;
    if (key === "background") return !value || Object.values(value as object).every((part) => !part);
    return value === undefined || value === null || value === "" || value === false;
  });
}
