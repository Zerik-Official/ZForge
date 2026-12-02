/** An image drawn as is; `file` is an absolute path once loaded. */
export interface ThemeImage {
  file: string;
  width: number | null;
  height: number | null;
}

/** A nine-slice frame: slice and border are top, right, bottom, left. */
export interface ThemeFrame {
  file: string;
  slice: [number, number, number, number];
  border: [number, number, number, number] | null;
  fill: boolean;
}

export interface ThemeControls {
  checkbox: { box: ThemeImage; check: ThemeImage; hover: ThemeImage | null; checkDisabled: ThemeImage | null } | null;
  slider: { track: ThemeFrame; thumb: ThemeImage } | null;
  select: { frame: ThemeFrame; arrow: ThemeImage | null } | null;
  tab: { active: ThemeFrame; inactive: ThemeFrame } | null;
  panel: ThemeFrame | null;
}

export interface LayoutControl {
  setting: string;
  x: number;
  y: number;
  width: number;
}

export interface LayoutSection {
  title: string | null;
  x: number;
  y: number;
  width: number;
  height: number;
  framed: boolean;
  controls: LayoutControl[];
}

export interface ThemeLayout {
  width: number;
  height: number;
  sections: LayoutSection[];
}

/** States an element can be styled in. */
export type ElementState = "hover" | "active" | "selected" | "disabled" | "focus";

/** An image drawn behind an element. */
export interface BackgroundImage {
  file: string;
  size: string | null;
  position: string | null;
  repeat: string | null;
}

/** Look of a named element in one state; every field is optional. */
export interface ElementLook {
  background?: { color?: string | null; image?: BackgroundImage | null; frame?: ThemeFrame | null } | null;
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
  /** Image shown instead of the element's own one. */
  image?: ThemeImage | null;
  hidden?: boolean;
}

/** Style of a named element, with its states and named variants. */
export interface ElementStyle extends ElementLook {
  states?: Partial<Record<ElementState, ElementLook>>;
  variants?: Record<string, ElementLook>;
}

/** Event a theme hook reacts to. */
export type ThemeEvent = "click" | "hover" | "focus" | "view" | "session" | "boot" | "notification" | "update";

/** One action of a hook; exactly one field is set. */
export interface HookAction {
  sound?: { file: string; volume: number } | null;
  stopSounds?: boolean;
  animate?: { target: string; animation: string; duration: number } | null;
  variant?: { target: string; variant: string; duration: number | null } | null;
}

/** A rule of `events.json`. */
export interface HookRule {
  event: ThemeEvent;
  target: string | null;
  value: string | null;
  do: HookAction[];
}

/** Hooks of a theme. */
export interface ThemeHooks {
  on: HookRule[];
  ambience: Record<string, { file: string; volume: number; fade: number }>;
}

/** Images that replace the launcher ones: by class id, by race and gender, and by notification kind. */
export interface ThemeIcons {
  classes: Record<string, string>;
  portraits: Record<string, string>;
  notifications: Record<string, string>;
}

/** The active theme as returned by the backend. */
export interface ThemeManifest {
  schemaVersion: number;
  id: string;
  name: string;
  author: string;
  version: string;
  description: string;
  /** Launcher versions the theme supports, such as `>=0.2.0, <=1.0.0`. */
  requires: string | null;
  /** Absolute path of the icon. */
  icon: string | null;
  /** Absolute paths of the screenshots. */
  previews: string[];
  colors: Record<string, string>;
  fonts: { family: string; file: string }[];
  typography: { body: string | null; heading: string | null };
  controls: ThemeControls;
  /** Layouts by settings category id. */
  layouts: Record<string, ThemeLayout>;
  /** Absolute paths of files that replace parts of the boot animation monolith. */
  boot: { model: string | null; albedo: string | null; mask: string | null };
  /** Size, radius and shadow tokens by name (version 2). */
  tokens: Record<string, string>;
  /** Style of the named elements of the interface (version 2). */
  elements: Record<string, ElementStyle>;
  /** Hooks run when events happen (version 2). */
  events: ThemeHooks;
  /** Texts that replace the launcher ones, by language and translation key (version 2). */
  texts: Record<string, Record<string, string>>;
  /** Class icons, portraits and notification images, as absolute paths (version 2). */
  icons: ThemeIcons;
  /** Sanitized `theme.css` (version 2). */
  css: string | null;
  /** Absolute path of each file `theme.css` references, by the relative path written in it. */
  cssFiles: Record<string, string>;
}

/** Why a theme cannot be used, with the field, file or position concerned. */
export interface ThemeError {
  problem: string;
  detail: string;
}

/** A theme as listed in the appearance tab. */
export interface ThemeSummary {
  id: string;
  name: string;
  author: string;
  version: string;
  description: string;
  /** Absolute path of the icon. */
  icon: string | null;
  /** Absolute paths of the screenshots. */
  previews: string[];
  /** Launcher versions the theme supports. */
  requires: string | null;
  /** The running launcher satisfies `requires`. */
  compatible: boolean;
  /** Why the theme cannot be used, when it is invalid. */
  error: ThemeError | null;
}

/** Identifier of the built-in theme. */
export const BUILT_IN_THEME = "dark";
