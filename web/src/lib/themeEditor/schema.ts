/**
 * What a version 2 theme may contain, as the launcher checks it: token and element names,
 * states, events, notification kinds and the rules every value must follow. The editor uses
 * the same lists and checks, so an exported theme always loads in the launcher.
 */

/** Color tokens of the launcher with their built-in values. */
export const COLOR_TOKENS: Record<string, string> = {
  bg: "#131615",
  "bg-soft": "#0f1211",
  "bg-card": "#191d1b",
  "bg-elevated": "#212523",
  "bg-hover": "#282d2a",
  "bg-input": "#151917",
  border: "rgba(225, 232, 222, 0.07)",
  "border-soft": "rgba(225, 232, 222, 0.04)",
  "border-strong": "rgba(225, 232, 222, 0.13)",
  primary: "#6fcfbf",
  "primary-hover": "#87dbcd",
  "primary-active": "#5bbcac",
  "on-primary": "#0c1a17",
  "primary-dim": "rgba(111, 207, 191, 0.16)",
  "primary-soft": "rgba(111, 207, 191, 0.08)",
  "primary-glow": "rgba(111, 207, 191, 0.3)",
  accent: "#6fcfbf",
  "accent-dim": "rgba(111, 207, 191, 0.12)",
  "accent-glow": "rgba(111, 207, 191, 0.25)",
  success: "#7fc28f",
  warning: "#d9b45a",
  danger: "#e07a6a",
  info: "#7fb0d9",
  text: "#e6e3da",
  "text-soft": "#c6c4ba",
  muted: "#8d9088",
  "muted-2": "#5f635d",
  "muted-3": "#3d413e",
  "scroll-track": "transparent",
  "scroll-thumb": "#333835",
  "scroll-thumb-hover": "#474d49",
};

/** Size, radius and shadow tokens of the launcher with their built-in values. */
export const SIZE_TOKENS: Record<string, string> = {
  "radius-sm": "7px",
  radius: "10px",
  "radius-lg": "14px",
  "radius-xl": "18px",
  "shadow-sm": "0 2px 8px rgba(0, 0, 0, 0.2)",
  "shadow-md": "0 8px 24px rgba(0, 0, 0, 0.3)",
  "shadow-lg": "0 18px 50px rgba(0, 0, 0, 0.45)",
  "shadow-glow": "none",
};

/** Named elements of the launcher, grouped by the part of the interface that holds them. */
export const ELEMENT_GROUPS: { id: string; names: string[] }[] = [
  { id: "window", names: ["window", "windowbar", "windowbar.button", "windowbar.close", "main", "tooltip"] },
  { id: "sidebar", names: ["sidebar", "sidebar.brand", "sidebar.item", "sidebar.subitem", "sidebar.game"] },
  {
    id: "home",
    names: [
      "home",
      "home.video",
      "home.background",
      "home.shade",
      "home.logo",
      "home.bar",
      "home.play",
      "home.account",
      "home.options",
      "home.dock",
      "home.dock.item",
      "home.message",
    ],
  },
  { id: "pages", names: ["games.page", "games.card", "addons.page", "addons.row"] },
  { id: "settings", names: ["settings.page", "settings.title", "settings.group", "settings.row"] },
  { id: "controls", names: ["button.primary", "button.secondary", "button.danger", "input"] },
  { id: "modal", names: ["modal.overlay", "modal", "modal.header", "modal.body", "modal.footer"] },
  { id: "splash", names: ["splash", "splash.progress", "splash.message"] },
];

/** Every element name, in the order of the groups. */
export const ELEMENT_NAMES: string[] = ELEMENT_GROUPS.flatMap((group) => group.names);

/** States an element can be styled in. */
export const ELEMENT_STATES = ["hover", "active", "selected", "disabled", "focus"] as const;
export type ElementState = (typeof ELEMENT_STATES)[number];

/** Events a hook can react to; the first three need a target element. */
export const THEME_EVENTS = ["click", "hover", "focus", "view", "session", "boot", "notification", "update"] as const;
export type ThemeEvent = (typeof THEME_EVENTS)[number];

/** Events that happen on an element rather than in the launcher. */
export const TARGETED_EVENTS: ThemeEvent[] = ["click", "hover", "focus"];

/** Views of the launcher, as sent with the `view` event. */
export const VIEWS = [
  "home",
  "games",
  "addons",
  "settings",
  "settings.general",
  "settings.appearance",
  "settings.accounts",
  "settings.notifications",
  "settings.richPresence",
  "settings.sdk",
];

/** Phases of a game session, as sent with the `session` event. */
export const SESSION_PHASES = [
  "idle",
  "launching",
  "running",
  "loading",
  "login",
  "realm_list",
  "character_select",
  "character_create",
  "in_world",
];

/** Kinds of Windows notification a theme can give an image or a sound. */
export const NOTIFICATION_KINDS = [
  "friend_online",
  "friend_offline",
  "whisper",
  "invite",
  "summon",
  "proposal",
  "trade",
  "trade_opened",
  "duel",
  "battleground",
  "arena",
  "ready_check",
  "ready_check_expiring",
  "auth_code",
  "auth_matrix",
];

/** Playable classes by id, for the class icons. */
export const CLASSES: Record<string, string> = {
  "1": "Warrior",
  "2": "Paladin",
  "3": "Hunter",
  "4": "Rogue",
  "5": "Priest",
  "6": "Death Knight",
  "7": "Shaman",
  "8": "Mage",
  "9": "Warlock",
  "10": "Monk",
  "11": "Druid",
  "12": "Demon Hunter",
};

/** Image files a theme may hold. */
export const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp", "gif", "blp"];
/** Sound files a theme may hold. */
export const SOUND_EXTENSIONS = ["ogg", "mp3", "wav"];

/** Longest text override, in characters. */
export const MAX_TEXT_CHARS = 500;

/** A theme id: lowercase letters, digits, `-` and `_`, and not the built-in one. */
export function validId(id: string): boolean {
  return id.length > 0 && id.length <= 64 && id !== "zforge" && /^[a-z0-9_-]+$/.test(id);
}

/** A color token value. */
export function validColor(value: string): boolean {
  return value.length > 0 && value.length <= 64 && !value.toLowerCase().includes("url") && /^[A-Za-z0-9#(),.% -]+$/.test(value);
}

/** A CSS value of an element property or a size token. */
export function validCssValue(value: string): boolean {
  const lower = value.toLowerCase();
  return (
    value.trim().length > 0 &&
    value.length <= 200 &&
    !lower.includes("url") &&
    !lower.includes("expression") &&
    /^[A-Za-z0-9 #(),.%\-+_/*]+$/.test(value)
  );
}

/** A font family name. */
export function validFamily(value: string): boolean {
  return value.length > 0 && value.length <= 64 && /^[A-Za-z0-9 _-]+$/.test(value);
}

/** A variant, animation, view or text key name. */
export function validName(value: string): boolean {
  return value.length > 0 && value.length <= 64 && /^[A-Za-z0-9._-]+$/.test(value);
}

/** Extension of a file name, lowercase and without the dot. */
export function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot < 0 ? "" : name.slice(dot + 1).toLowerCase();
}

/** A file name safe inside a theme: lowercase, no spaces or odd characters. */
export function safeFileName(name: string): string {
  const extension = extensionOf(name);
  const base = (extension ? name.slice(0, -(extension.length + 1)) : name)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "file"}${extension ? `.${extension}` : ""}`;
}

const ALLOWED_AT_RULES = ["@keyframes", "@font-face", "@media"];
const FORBIDDEN_CSS = ["expression(", "javascript:", "vbscript:", "behavior", "-moz-binding", "</", "<!--", "\\"];

/**
 * Check `theme.css` with the rules of the launcher.
 *
 * @returns The first problem found, or `null` when the launcher accepts it.
 */
export function checkThemeCss(css: string): string | null {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  if (text.includes("/*")) return "unclosed comment";
  const lower = text.toLowerCase();
  const forbidden = FORBIDDEN_CSS.find((pattern) => lower.includes(pattern));
  if (forbidden) return `forbidden text: ${forbidden}`;
  return checkRules(text, false);
}

function splitBlocks(css: string): { prelude: string; body: string }[] | string {
  const blocks: { prelude: string; body: string }[] = [];
  let depth = 0;
  let preludeStart = 0;
  let bodyStart = 0;
  let prelude = "";
  for (let index = 0; index < css.length; index += 1) {
    const character = css[index];
    if (character === "{") {
      if (depth === 0) {
        prelude = css.slice(preludeStart, index).trim();
        bodyStart = index + 1;
      }
      depth += 1;
    } else if (character === "}") {
      if (depth === 0) return "unbalanced braces";
      depth -= 1;
      if (depth === 0) {
        blocks.push({ prelude, body: css.slice(bodyStart, index) });
        preludeStart = index + 1;
      }
    } else if (character === ";" && depth === 0) {
      return `statement outside a rule: ${css.slice(preludeStart, index).trim()}`;
    }
  }
  if (depth !== 0) return "unbalanced braces";
  if (css.slice(preludeStart).trim()) return "text after the last rule";
  return blocks;
}

function checkUrls(body: string): string | null {
  for (const match of body.matchAll(/url\(([^)]*)\)/gi)) {
    const path = match[1].trim().replace(/^["']|["']$/g, "");
    if (!path || path.includes(":") || path.startsWith("/") || path.split("/").includes("..")) {
      return `url outside the theme: ${path}`;
    }
  }
  return null;
}

function checkRules(css: string, inKeyframes: boolean): string | null {
  const blocks = splitBlocks(css);
  if (typeof blocks === "string") return blocks;
  for (const block of blocks) {
    const lower = block.prelude.toLowerCase();
    let problem: string | null;
    if (lower.startsWith("@")) {
      const name = lower.split(/[\s(]/)[0];
      if (!ALLOWED_AT_RULES.includes(name)) return `at-rule not allowed: ${name}`;
      problem = name === "@font-face" ? checkUrls(block.body) : checkRules(block.body, name === "@keyframes");
    } else if (inKeyframes) {
      problem = checkUrls(block.body);
    } else if (block.prelude === ":root") {
      const declaration = block.body
        .split(";")
        .map((line) => line.trim())
        .find((line) => line && !line.startsWith("--"));
      problem = declaration ? `:root may only set variables: ${declaration}` : checkUrls(block.body);
    } else {
      const selector = block.prelude
        .split(",")
        .map((part) => part.trim())
        .find((part) => !part.startsWith("[data-zf"));
      problem = selector !== undefined ? `selector outside the named elements: ${selector}` : checkUrls(block.body);
    }
    if (problem) return problem;
  }
  return null;
}
