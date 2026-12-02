/** Shape of a version 2 theme while it is edited, with its files kept in memory. */

import type { ElementState, ThemeEvent } from "./schema";

/** An image stretched as a nine-slice frame. */
export interface ThemeFrame {
  file: string;
  slice: [number, number, number, number];
  border?: [number, number, number, number] | null;
  fill?: boolean;
}

/** An image shown instead of the element's own one. */
export interface ThemeImage {
  file: string;
  width?: number | null;
  height?: number | null;
}

/** An image drawn behind an element. */
export interface BackgroundImage {
  file: string;
  size?: string | null;
  position?: string | null;
  repeat?: string | null;
}

/** What is drawn behind an element. */
export interface ElementBackground {
  color?: string | null;
  image?: BackgroundImage | null;
  frame?: ThemeFrame | null;
}

/** Look of an element in one state; every field is optional. */
export interface ElementLook {
  background?: ElementBackground | null;
  color?: string | null;
  border?: string | null;
  radius?: string | null;
  padding?: string | null;
  opacity?: string | null;
  fontFamily?: string | null;
  fontSize?: string | null;
  fontWeight?: string | null;
  letterSpacing?: string | null;
  textTransform?: string | null;
  shadow?: string | null;
  textShadow?: string | null;
  filter?: string | null;
  backdropBlur?: string | null;
  transform?: string | null;
  transition?: string | null;
  animation?: string | null;
  cursor?: string | null;
  image?: ThemeImage | null;
  hidden?: boolean;
}

/** Style of a named element, with its states and named variants. */
export interface ElementStyle extends ElementLook {
  states?: Partial<Record<ElementState, ElementLook>>;
  variants?: Record<string, ElementLook>;
}

/** One action of a hook; exactly one field is set. */
export interface HookAction {
  sound?: { file: string; volume?: number };
  stopSounds?: boolean;
  animate?: { target: string; animation: string; duration: number };
  variant?: { target: string; variant: string; duration?: number | null };
}

/** A rule of `events.json`. */
export interface HookRule {
  event: ThemeEvent;
  target?: string | null;
  value?: string | null;
  do: HookAction[];
}

/** A sound played in a loop while a view is open. */
export interface Ambience {
  file: string;
  volume?: number;
  fade?: number;
}

/** Contents of `events.json`. */
export interface ThemeHooks {
  on: HookRule[];
  ambience: Record<string, Ambience>;
}

/** Contents of `icons.json`. */
export interface ThemeIcons {
  classes: Record<string, string>;
  portraits: Record<string, string>;
  notifications: Record<string, string>;
}

/** A file of the theme kept in memory, by its path inside the theme folder. */
export interface ThemeAsset {
  path: string;
  blob: Blob;
  /** Object URL the preview loads it from. */
  url: string;
}

/** Name, author and the other fields of `theme.json` the editor shows. */
export interface ThemeMeta {
  id: string;
  name: string;
  author: string;
  version: string;
  description: string;
}

/** A theme being edited. */
export interface ThemeDraft {
  meta: ThemeMeta;
  colors: Record<string, string>;
  sizes: Record<string, string>;
  elements: Record<string, ElementStyle>;
  events: ThemeHooks;
  icons: ThemeIcons;
  texts: Record<"en" | "es", Record<string, string>>;
  css: string;
  /** Images and sounds by path. */
  assets: Record<string, ThemeAsset>;
  /**
   * Fields of an imported `theme.json` the editor does not change (fonts, typography,
   * controls, layouts, boot...), written back as they were.
   */
  manifestExtra: Record<string, unknown>;
  /** Files of an imported theme the editor does not show (fonts, models...), kept as they were. */
  otherFiles: Record<string, Blob>;
}

/** An empty theme. */
export function emptyDraft(): ThemeDraft {
  return {
    meta: { id: "my-theme", name: "My theme", author: "", version: "1.0.0", description: "" },
    colors: {},
    sizes: {},
    elements: {},
    events: { on: [], ambience: {} },
    icons: { classes: {}, portraits: {}, notifications: {} },
    texts: { en: {}, es: {} },
    css: "",
    assets: {},
    manifestExtra: {},
    otherFiles: {},
  };
}
