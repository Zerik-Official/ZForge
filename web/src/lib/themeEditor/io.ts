/**
 * Turns a theme being edited into the files of a version 2 theme and back: export to a zip
 * with one top folder, import from a theme zip, and the checks the launcher runs on load.
 */

import {
  CLASSES,
  COLOR_TOKENS,
  ELEMENT_NAMES,
  ELEMENT_STATES,
  IMAGE_EXTENSIONS,
  MAX_TEXT_CHARS,
  NOTIFICATION_KINDS,
  SIZE_TOKENS,
  SOUND_EXTENSIONS,
  TARGETED_EVENTS,
  checkThemeCss,
  extensionOf,
  validColor,
  validCssValue,
  validFamily,
  validId,
  validName,
} from "./schema";
import { isEmptyLook } from "./styles";
import {
  emptyDraft,
  type ElementLook,
  type ElementStyle,
  type HookAction,
  type ThemeAsset,
  type ThemeDraft,
  type ThemeHooks,
  type ThemeIcons,
} from "./types";
import { readZip, writeZip, type ZipEntry } from "./zip";

/** Fields of `theme.json` the editor manages itself. */
const MANAGED_FIELDS = ["schemaVersion", "id", "name", "author", "version", "description", "colors", "tokens", "elements", "events", "icons", "texts"];

/** Files of a theme the editor reads into its own panels. */
const MANAGED_FILES = ["theme.json", "tokens.json", "elements.json", "events.json", "icons.json", "texts.json", "theme.css"];

/** CSS properties of a look that hold plain values. */
const CSS_FIELDS: (keyof ElementLook)[] = [
  "color",
  "border",
  "radius",
  "padding",
  "opacity",
  "fontSize",
  "fontWeight",
  "letterSpacing",
  "textTransform",
  "shadow",
  "textShadow",
  "filter",
  "backdropBlur",
  "transform",
  "transition",
  "animation",
  "cursor",
];

/** A problem that would stop the launcher from loading the theme. */
export interface ThemeProblem {
  /** Where it is, such as `home.play.hover.color` or `events 2`. */
  where: string;
  /** What is wrong, as a key of the editor messages. */
  code: "id" | "name" | "color" | "size" | "value" | "family" | "variant" | "frame" | "file" | "hook" | "text" | "icon" | "css";
  detail?: string;
}

function json(value: unknown): Uint8Array {
  return new TextEncoder().encode(`${JSON.stringify(value, null, 2)}\n`);
}

function cleanLook(look: ElementLook | undefined): ElementLook | undefined {
  if (!look || isEmptyLook(look)) return undefined;
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(look)) {
    if (key === "states" || key === "variants") continue;
    if (key === "background") {
      const background = Object.fromEntries(Object.entries(value ?? {}).filter(([, part]) => part));
      if (Object.keys(background).length) result.background = background;
    } else if (value !== undefined && value !== null && value !== "" && value !== false) {
      result[key] = value;
    }
  }
  return result as ElementLook;
}

/** Element styles without empty looks, states or variants. */
export function cleanElements(elements: Record<string, ElementStyle>): Record<string, ElementStyle> {
  const result: Record<string, ElementStyle> = {};
  for (const [name, style] of Object.entries(elements)) {
    const clean: ElementStyle = { ...(cleanLook(style) ?? {}) };
    const states = Object.fromEntries(
      Object.entries(style.states ?? {}).flatMap(([state, look]) => {
        const cleaned = cleanLook(look);
        return cleaned ? [[state, cleaned]] : [];
      }),
    );
    if (Object.keys(states).length) clean.states = states;
    if (style.variants && Object.keys(style.variants).length) {
      clean.variants = Object.fromEntries(Object.entries(style.variants).map(([variant, look]) => [variant, cleanLook(look) ?? {}]));
    }
    if (Object.keys(clean).length) result[name] = clean;
  }
  return result;
}

/** Every file path a theme refers to, with where it is used. */
function referencedFiles(draft: ThemeDraft): { path: string; where: string; kind: "image" | "sound" }[] {
  const files: { path: string; where: string; kind: "image" | "sound" }[] = [];
  const fromLook = (look: ElementLook | undefined, where: string) => {
    if (!look) return;
    if (look.background?.image?.file) files.push({ path: look.background.image.file, where, kind: "image" });
    if (look.background?.frame?.file) files.push({ path: look.background.frame.file, where, kind: "image" });
    if (look.image?.file) files.push({ path: look.image.file, where, kind: "image" });
  };
  for (const [name, style] of Object.entries(draft.elements)) {
    fromLook(style, name);
    for (const [state, look] of Object.entries(style.states ?? {})) fromLook(look, `${name}.${state}`);
    for (const [variant, look] of Object.entries(style.variants ?? {})) fromLook(look, `${name}.${variant}`);
  }
  for (const [group, map] of Object.entries(draft.icons)) {
    for (const [key, path] of Object.entries(map as Record<string, string>)) files.push({ path, where: `icons.${group}.${key}`, kind: "image" });
  }
  draft.events.on.forEach((rule, index) => {
    for (const action of rule.do) if (action.sound?.file) files.push({ path: action.sound.file, where: `events ${index + 1}`, kind: "sound" });
  });
  for (const [view, ambience] of Object.entries(draft.events.ambience)) {
    files.push({ path: ambience.file, where: `ambience.${view}`, kind: "sound" });
  }
  return files;
}

function checkLook(look: ElementLook, where: string, problems: ThemeProblem[]) {
  for (const field of CSS_FIELDS) {
    const value = look[field];
    if (typeof value === "string" && value && !validCssValue(value)) problems.push({ where: `${where}.${field}`, code: "value", detail: value });
  }
  if (look.background?.color && !validCssValue(look.background.color)) {
    problems.push({ where: `${where}.background.color`, code: "value", detail: look.background.color });
  }
  for (const part of ["size", "position", "repeat"] as const) {
    const value = look.background?.image?.[part];
    if (value && !validCssValue(value)) problems.push({ where: `${where}.background.image.${part}`, code: "value", detail: value });
  }
  if (look.fontFamily && !validFamily(look.fontFamily)) problems.push({ where: `${where}.fontFamily`, code: "family", detail: look.fontFamily });
  const frame = look.background?.frame;
  if (frame && ![...frame.slice, ...(frame.border ?? [])].every((number) => Number.isFinite(number) && number >= 0)) {
    problems.push({ where: `${where}.background.frame`, code: "frame" });
  }
}

function actionCount(action: HookAction): number {
  return [action.sound, action.stopSounds, action.animate, action.variant].filter(Boolean).length;
}

/** Everything the launcher would refuse in the theme. */
export function checkDraft(draft: ThemeDraft): ThemeProblem[] {
  const problems: ThemeProblem[] = [];
  if (!validId(draft.meta.id)) problems.push({ where: "id", code: "id", detail: draft.meta.id });
  if (!draft.meta.name.trim() || draft.meta.name.length > 80) problems.push({ where: "name", code: "name" });
  for (const [token, value] of Object.entries(draft.colors)) {
    if (!(token in COLOR_TOKENS) || !validColor(value)) problems.push({ where: `colors.${token}`, code: "color", detail: value });
  }
  for (const [token, value] of Object.entries(draft.sizes)) {
    if (!(token in SIZE_TOKENS) || !validCssValue(value)) problems.push({ where: `sizes.${token}`, code: "size", detail: value });
  }
  for (const [name, style] of Object.entries(draft.elements)) {
    checkLook(style, name, problems);
    for (const state of ELEMENT_STATES) {
      const look = style.states?.[state];
      if (look) checkLook(look, `${name}.${state}`, problems);
    }
    for (const [variant, look] of Object.entries(style.variants ?? {})) {
      if (!validName(variant)) problems.push({ where: `${name}.${variant}`, code: "variant" });
      checkLook(look, `${name}.${variant}`, problems);
    }
  }
  draft.events.on.forEach((rule, index) => {
    const where = `events ${index + 1}`;
    const targeted = TARGETED_EVENTS.includes(rule.event);
    const targetOk = targeted ? !!rule.target && ELEMENT_NAMES.includes(rule.target) : !rule.target;
    const valueOk = !rule.value || validName(rule.value);
    const kindOk = rule.event !== "notification" || !rule.value || NOTIFICATION_KINDS.includes(rule.value);
    if (!targetOk || !valueOk || !kindOk || rule.do.length === 0) problems.push({ where, code: "hook" });
    for (const action of rule.do) {
      if (actionCount(action) !== 1) problems.push({ where, code: "hook" });
      const volume = action.sound?.volume ?? 1;
      if (action.sound && !(volume >= 0 && volume <= 1)) problems.push({ where, code: "hook", detail: "volume" });
      if (action.animate && (!ELEMENT_NAMES.includes(action.animate.target) || !validName(action.animate.animation) || !(action.animate.duration >= 0))) {
        problems.push({ where, code: "hook", detail: action.animate.target });
      }
      if (action.variant && !draft.elements[action.variant.target]?.variants?.[action.variant.variant]) {
        problems.push({ where, code: "hook", detail: `${action.variant.target}.${action.variant.variant}` });
      }
    }
  });
  for (const [view, ambience] of Object.entries(draft.events.ambience)) {
    const volume = ambience.volume ?? 1;
    if (!validName(view) || !(volume >= 0 && volume <= 1) || !((ambience.fade ?? 0) >= 0)) problems.push({ where: `ambience.${view}`, code: "hook" });
  }
  for (const [language, texts] of Object.entries(draft.texts)) {
    for (const [key, value] of Object.entries(texts)) {
      if (!validName(key) || value.length > MAX_TEXT_CHARS) problems.push({ where: `texts.${language}.${key}`, code: "text" });
    }
  }
  for (const key of Object.keys(draft.icons.classes)) if (!(key in CLASSES)) problems.push({ where: `icons.classes.${key}`, code: "icon" });
  for (const key of Object.keys(draft.icons.portraits)) {
    if (!/^([1-9]|[12]\d|3[0-2])-[01]$/.test(key)) problems.push({ where: `icons.portraits.${key}`, code: "icon" });
  }
  for (const key of Object.keys(draft.icons.notifications)) {
    if (!NOTIFICATION_KINDS.includes(key)) problems.push({ where: `icons.notifications.${key}`, code: "icon" });
  }
  for (const file of referencedFiles(draft)) {
    const extensions = file.kind === "image" ? IMAGE_EXTENSIONS : SOUND_EXTENSIONS;
    if (!draft.assets[file.path] || !extensions.includes(extensionOf(file.path))) problems.push({ where: file.where, code: "file", detail: file.path });
  }
  if (draft.css.trim()) {
    const problem = checkThemeCss(draft.css);
    if (problem) problems.push({ where: "theme.css", code: "css", detail: problem });
    for (const match of draft.css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
      const path = match[1].trim();
      if (!draft.assets[path] && !draft.otherFiles[path]) problems.push({ where: "theme.css", code: "file", detail: path });
    }
  }
  return problems;
}

function nonEmpty<T extends object>(value: T): boolean {
  return Object.values(value).some((part) => (Array.isArray(part) ? part.length > 0 : part && typeof part === "object" ? Object.keys(part).length > 0 : !!part));
}

/** Files of the theme by path inside its folder. */
export async function themeFiles(draft: ThemeDraft): Promise<ZipEntry[]> {
  const { id, name, author, version, description } = draft.meta;
  const manifest: Record<string, unknown> = { schemaVersion: 2, id, name };
  if (author.trim()) manifest.author = author.trim();
  if (version.trim()) manifest.version = version.trim();
  if (description.trim()) manifest.description = description.trim();
  Object.assign(manifest, draft.manifestExtra);
  const files: ZipEntry[] = [{ name: "theme.json", data: json(manifest) }];

  const tokens: Record<string, unknown> = {};
  if (Object.keys(draft.colors).length) tokens.colors = draft.colors;
  if (Object.keys(draft.sizes).length) tokens.sizes = draft.sizes;
  if (Object.keys(tokens).length) files.push({ name: "tokens.json", data: json(tokens) });

  const elements = cleanElements(draft.elements);
  if (Object.keys(elements).length) files.push({ name: "elements.json", data: json(elements) });
  if (nonEmpty(draft.events)) files.push({ name: "events.json", data: json(draft.events) });
  if (nonEmpty(draft.icons)) {
    const icons = Object.fromEntries(Object.entries(draft.icons).filter(([, map]) => Object.keys(map).length));
    files.push({ name: "icons.json", data: json(icons) });
  }
  const texts = Object.fromEntries(Object.entries(draft.texts).filter(([, entries]) => Object.keys(entries).length));
  if (Object.keys(texts).length) files.push({ name: "texts.json", data: json(texts) });
  if (draft.css.trim()) files.push({ name: "theme.css", data: new TextEncoder().encode(`${draft.css.trim()}\n`) });

  for (const asset of Object.values(draft.assets)) files.push({ name: asset.path, data: new Uint8Array(await asset.blob.arrayBuffer()) });
  for (const [path, blob] of Object.entries(draft.otherFiles)) files.push({ name: path, data: new Uint8Array(await blob.arrayBuffer()) });
  return files;
}

/** The theme as a zip with one top folder named after its id, as the launcher imports it. */
export async function exportTheme(draft: ThemeDraft): Promise<Blob> {
  const files = await themeFiles(draft);
  return writeZip(files.map((file) => ({ name: `${draft.meta.id}/${file.name}`, data: file.data })));
}

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  ogg: "audio/ogg",
  mp3: "audio/mpeg",
  wav: "audio/wav",
};

/** A theme file kept in memory, with an address for the preview. */
export function makeAsset(path: string, data: Blob | Uint8Array): ThemeAsset {
  const blob = data instanceof Blob ? data : new Blob([data as BlobPart], { type: MIME[extensionOf(path)] ?? "application/octet-stream" });
  return { path, blob, url: URL.createObjectURL(blob) };
}

/** Free the preview addresses of a theme's files. */
export function releaseAssets(draft: ThemeDraft) {
  for (const asset of Object.values(draft.assets)) URL.revokeObjectURL(asset.url);
}

function parse<T>(entries: Map<string, Uint8Array>, name: string): T | undefined {
  const data = entries.get(name);
  if (!data) return undefined;
  try {
    return JSON.parse(new TextDecoder().decode(data)) as T;
  } catch {
    throw new Error(`${name} is not valid JSON`);
  }
}

/**
 * Read a theme from its files, by path inside the theme folder.
 *
 * @throws When there is no `theme.json` or a JSON file cannot be read.
 */
export function draftFromFiles(files: ZipEntry[]): ThemeDraft {
  const byName = new Map(files.map((file) => [file.name, file.data]));
  const manifest = parse<Record<string, unknown>>(byName, "theme.json");
  if (!manifest) throw new Error("theme.json not found");
  const draft = emptyDraft();
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  draft.meta = {
    id: text(manifest.id),
    name: text(manifest.name),
    author: text(manifest.author),
    version: text(manifest.version),
    description: text(manifest.description),
  };
  draft.manifestExtra = Object.fromEntries(Object.entries(manifest).filter(([key]) => !MANAGED_FIELDS.includes(key)));
  draft.colors = { ...((manifest.colors as Record<string, string>) ?? {}) };
  draft.sizes = { ...((manifest.tokens as Record<string, string>) ?? {}) };
  draft.elements = { ...((manifest.elements as Record<string, ElementStyle>) ?? {}) };
  const inlineEvents = manifest.events as Partial<ThemeHooks> | undefined;
  draft.events = { on: inlineEvents?.on ?? [], ambience: inlineEvents?.ambience ?? {} };
  const inlineIcons = (manifest.icons as Partial<ThemeIcons>) ?? {};
  draft.icons = { classes: { ...inlineIcons.classes }, portraits: { ...inlineIcons.portraits }, notifications: { ...inlineIcons.notifications } };
  const inlineTexts = (manifest.texts as Partial<ThemeDraft["texts"]>) ?? {};
  draft.texts = { en: { ...inlineTexts.en }, es: { ...inlineTexts.es } };

  const tokens = parse<{ colors?: Record<string, string>; sizes?: Record<string, string>; fonts?: unknown[]; typography?: unknown }>(byName, "tokens.json");
  if (tokens) {
    Object.assign(draft.colors, tokens.colors);
    Object.assign(draft.sizes, tokens.sizes);
    if (tokens.fonts?.length) draft.manifestExtra.fonts = [...((draft.manifestExtra.fonts as unknown[]) ?? []), ...tokens.fonts];
    if (tokens.typography) draft.manifestExtra.typography = tokens.typography;
  }
  Object.assign(draft.elements, parse<Record<string, ElementStyle>>(byName, "elements.json"));
  const events = parse<Partial<ThemeHooks>>(byName, "events.json");
  if (events) draft.events = { on: events.on ?? [], ambience: events.ambience ?? {} };
  const icons = parse<Partial<ThemeIcons>>(byName, "icons.json");
  if (icons) {
    Object.assign(draft.icons.classes, icons.classes);
    Object.assign(draft.icons.portraits, icons.portraits);
    Object.assign(draft.icons.notifications, icons.notifications);
  }
  const texts = parse<Partial<ThemeDraft["texts"]>>(byName, "texts.json");
  if (texts) {
    Object.assign(draft.texts.en, texts.en);
    Object.assign(draft.texts.es, texts.es);
  }
  const css = byName.get("theme.css");
  if (css) draft.css = new TextDecoder().decode(css);

  for (const file of files) {
    if (MANAGED_FILES.includes(file.name)) continue;
    const extension = extensionOf(file.name);
    if (IMAGE_EXTENSIONS.includes(extension) || SOUND_EXTENSIONS.includes(extension)) draft.assets[file.name] = makeAsset(file.name, file.data);
    else draft.otherFiles[file.name] = new Blob([file.data as BlobPart]);
  }
  return draft;
}

/**
 * Read a theme zip, with or without a top folder.
 *
 * @throws When the zip holds no theme.
 */
export async function importTheme(zip: Blob): Promise<ThemeDraft> {
  const entries = await readZip(zip);
  let root = "";
  if (!entries.some((entry) => entry.name === "theme.json")) {
    const manifest = entries
      .filter((entry) => entry.name.endsWith("/theme.json"))
      .sort((a, b) => a.name.split("/").length - b.name.split("/").length)[0];
    if (!manifest) throw new Error("theme.json not found");
    root = manifest.name.slice(0, -"theme.json".length);
  }
  return draftFromFiles(
    entries.filter((entry) => entry.name.startsWith(root)).map((entry) => ({ name: entry.name.slice(root.length), data: entry.data })),
  );
}

/** Text files of the Forge example theme, bundled with the site. */
const FORGE_TEXTS = import.meta.glob("../../../../docs/themes/forge/*.{json,css}", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;

/** Addresses of the images and sounds of the Forge example theme, bundled with the site. */
const FORGE_FILES = import.meta.glob("../../../../docs/themes/forge/{images,sounds}/*", { query: "?url", import: "default", eager: true }) as Record<
  string,
  string
>;

function forgePath(path: string): string {
  return path.split("/docs/themes/forge/")[1];
}

/** The Forge example theme of the documentation. */
export async function loadForgeExample(): Promise<ThemeDraft> {
  const encoder = new TextEncoder();
  const texts = Object.entries(FORGE_TEXTS).map(([path, text]) => ({ name: forgePath(path), data: encoder.encode(text) }));
  const files = await Promise.all(
    Object.entries(FORGE_FILES).map(async ([path, address]) => {
      const response = await fetch(address);
      if (!response.ok) throw new Error(`could not load ${forgePath(path)}`);
      return { name: forgePath(path), data: new Uint8Array(await response.arrayBuffer()) };
    }),
  );
  return draftFromFiles([...texts, ...files]);
}
