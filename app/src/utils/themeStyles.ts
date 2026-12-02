/**
 * Turns the element styles of a version 2 theme into CSS for the named elements of the
 * interface (`[data-zf="…"]`), and points the `url()` of `theme.css` at the theme files.
 *
 * The values were checked by the backend: they hold no `url()`, escapes or characters
 * that could end a declaration. Files are passed through `resolve`, which turns an
 * absolute path into an address the webview can load.
 */

import type { ElementLook, ElementState, ElementStyle, ThemeFrame } from "@/types/domains/theme";

/** Turns an absolute theme file path into an address the webview can load. */
export type ResolveFile = (path: string) => string;

/** Selector suffix of each element state. */
const STATE_SELECTORS: Record<ElementState, string[]> = {
  hover: [":hover:not(:disabled)"],
  active: [":active:not(:disabled)"],
  selected: ['[data-selected="true"]', '[aria-current="page"]'],
  disabled: [":disabled", '[aria-disabled="true"]'],
  focus: [":focus-visible"],
};

/** Order in which state rules are written, so later states win over earlier ones. */
const STATE_ORDER: ElementState[] = ["selected", "hover", "focus", "active", "disabled"];

function url(resolve: ResolveFile, path: string): string {
  return `url("${resolve(path).replaceAll('"', "%22")}")`;
}

function frameDeclarations(frame: ThemeFrame, resolve: ResolveFile): string[] {
  const [top, right, bottom, left] = frame.slice;
  const border = frame.border ?? frame.slice;
  return [
    "border-style: solid",
    "border-color: transparent",
    `border-width: ${border.map((width) => `${width}px`).join(" ")}`,
    `border-image-source: ${url(resolve, frame.file)}`,
    `border-image-slice: ${top} ${right} ${bottom} ${left}${frame.fill ? " fill" : ""}`,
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
    declarations.push(`background-image: ${url(resolve, background.image.file)}`);
    add("background-size", background.image.size ?? "cover");
    add("background-position", background.image.position ?? "center");
    add("background-repeat", background.image.repeat ?? "no-repeat");
  }
  if (background?.frame) {
    declarations.push(...frameDeclarations(background.frame, resolve));
    if (!background.color && !background.image) declarations.push("background: transparent");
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
    declarations.push(`content: ${url(resolve, look.image.file)}`);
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
      if (!look) continue;
      rules.push(rule(STATE_SELECTORS[state].map((suffix) => `${base}${suffix}`), lookDeclarations(look, resolve)));
    }
    for (const [variant, look] of Object.entries(style.variants ?? {})) {
      rules.push(rule([`${base}[data-zf-variant~="${variant}"]`], lookDeclarations(look, resolve)));
    }
  }
  return rules.filter(Boolean).join("\n\n");
}

/** `theme.css` with each relative `url()` replaced by the address of the theme file. */
export function themeCss(css: string, files: Record<string, string>, resolve: ResolveFile): string {
  return css.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (match, _quote: string, path: string) => {
    const file = files[path.trim()];
    return file ? url(resolve, file) : match;
  });
}
