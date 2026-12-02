/**
 * Runs the hooks of the active theme: sounds, animations and variants when something
 * happens in the launcher, and a looping ambience sound for each view.
 *
 * Clicks, hovers and focus are caught once on the document and matched against the
 * `data-zf` names of the element and its ancestors, so every named element can trigger a
 * hook without its component knowing. The launcher reports the other events with
 * {@link emitThemeEvent}. All sounds follow the theme volume of the settings.
 */

import type { HookAction, ThemeEvent, ThemeHooks } from "@/types/domains/theme";
import { toDisplaySrc } from "./asset";
import { elementSelector } from "./themeStyles";

/** Ambience sound playing for the current view. */
interface Ambience {
  key: string;
  audio: HTMLAudioElement;
  volume: number;
  fade: number;
}

let hooks: ThemeHooks | null = null;
let volume = 0.6;
let currentView: string | null = null;
let ambience: Ambience | null = null;
let listening = false;
const playing = new Set<HTMLAudioElement>();

/** How long a hook waits for its element to appear, as views render after loading. */
const TARGET_WAIT_MS = 1500;
const TARGET_RETRY_MS = 50;

/**
 * Elements with a name, waiting briefly for them when the view that holds them is still
 * loading.
 */
function withTargets(target: string, apply: (elements: HTMLElement[]) => void, waited = 0) {
  const elements = [...document.querySelectorAll<HTMLElement>(elementSelector(target))];
  if (elements.length || waited >= TARGET_WAIT_MS) {
    if (elements.length) apply(elements);
    return;
  }
  window.setTimeout(() => withTargets(target, apply, waited + TARGET_RETRY_MS), TARGET_RETRY_MS);
}
const variantTimers = new Map<string, number>();

/** Whether a rule value matches an event value: equal, or a parent of it (`settings` for `settings.sdk`). */
function matches(ruleValue: string | null, value: string | undefined): boolean {
  if (!ruleValue) return true;
  if (!value) return false;
  return value === ruleValue || value.startsWith(`${ruleValue}.`);
}

function playSound(file: string, level: number) {
  if (volume <= 0) return;
  const audio = new Audio(toDisplaySrc(file));
  audio.volume = Math.min(1, Math.max(0, level * volume));
  playing.add(audio);
  audio.addEventListener("ended", () => playing.delete(audio));
  audio.play().catch((error: unknown) => {
    playing.delete(audio);
    console.warn("Could not play a theme sound", error);
  });
}

function stopSounds() {
  for (const audio of playing) audio.pause();
  playing.clear();
}

function animate(target: string, animation: string, duration: number) {
  withTargets(target, (elements) => {
    for (const element of elements) {
      element.style.animation = "none";
      void element.offsetWidth;
      element.style.animation = `${animation} ${duration}ms`;
      window.setTimeout(() => {
        if (element.style.animation.startsWith(animation)) element.style.animation = "";
      }, duration);
    }
  });
}

function setVariant(target: string, variant: string, duration: number | null) {
  withTargets(target, (elements) => applyVariant(elements, target, variant, duration));
}

function applyVariant(elements: HTMLElement[], target: string, variant: string, duration: number | null) {
  const key = `${target}:${variant}`;
  window.clearTimeout(variantTimers.get(key));
  for (const element of elements) {
    if (duration === null) {
      element.setAttribute("data-zf-variant", variant);
    } else {
      const current = new Set((element.getAttribute("data-zf-variant") ?? "").split(" ").filter(Boolean));
      current.add(variant);
      element.setAttribute("data-zf-variant", [...current].join(" "));
    }
  }
  if (duration === null) return;
  const timer = window.setTimeout(() => {
    for (const element of document.querySelectorAll<HTMLElement>(elementSelector(target))) {
      const current = (element.getAttribute("data-zf-variant") ?? "").split(" ").filter((name) => name && name !== variant);
      if (current.length) element.setAttribute("data-zf-variant", current.join(" "));
      else element.removeAttribute("data-zf-variant");
    }
    variantTimers.delete(key);
  }, duration);
  variantTimers.set(key, timer);
}

function run(action: HookAction) {
  if (action.sound) playSound(action.sound.file, action.sound.volume);
  if (action.stopSounds) stopSounds();
  if (action.animate) animate(action.animate.target, action.animate.animation, action.animate.duration);
  if (action.variant) setVariant(action.variant.target, action.variant.variant, action.variant.duration);
}

/**
 * Run the hooks of an event.
 *
 * @param event - What happened.
 * @param value - The view, phase or element name the event is about.
 */
export function emitThemeEvent(event: ThemeEvent, value?: string) {
  if (event === "view" && value) updateAmbience(value);
  if (!hooks) return;
  for (const rule of hooks.on) {
    if (rule.event !== event) continue;
    const targeted = event === "click" || event === "hover" || event === "focus";
    if (targeted ? rule.target !== value : !matches(rule.value, value)) continue;
    for (const action of rule.do) run(action);
  }
}

function fadeTo(audio: HTMLAudioElement, target: number, fade: number, onDone?: () => void) {
  const start = audio.volume;
  const begin = performance.now();
  const step = (now: number) => {
    const progress = fade > 0 ? Math.min(1, (now - begin) / fade) : 1;
    audio.volume = Math.min(1, Math.max(0, start + (target - start) * progress));
    if (progress < 1) requestAnimationFrame(step);
    else onDone?.();
  };
  requestAnimationFrame(step);
}

function ambienceFor(view: string): { key: string; file: string; volume: number; fade: number } | null {
  if (!hooks) return null;
  let key: string | null = view;
  while (key) {
    const entry = hooks.ambience[key];
    if (entry) return { key, ...entry };
    const dot: number = key.lastIndexOf(".");
    key = dot > 0 ? key.slice(0, dot) : null;
  }
  return null;
}

function stopAmbience(fade: number) {
  const previous = ambience;
  ambience = null;
  if (!previous) return;
  fadeTo(previous.audio, 0, fade, () => previous.audio.pause());
}

function updateAmbience(view: string) {
  currentView = view;
  const next = ambienceFor(view);
  if (ambience && next && ambience.key === next.key) return;
  stopAmbience(ambience?.fade ?? 0);
  if (!next || volume <= 0) return;
  const audio = new Audio(toDisplaySrc(next.file));
  audio.loop = true;
  audio.volume = 0;
  ambience = { key: next.key, audio, volume: next.volume, fade: next.fade };
  audio
    .play()
    .then(() => fadeTo(audio, next.volume * volume, next.fade))
    .catch((error: unknown) => console.warn("Could not play the theme ambience", error));
}

/** Names of the element and of its named ancestors, nearest first. */
function namesOf(target: EventTarget | null, until?: Node | null): { element: Element; name: string }[] {
  const names: { element: Element; name: string }[] = [];
  let element = target instanceof Element ? target.closest("[data-zf]") : null;
  while (element) {
    const name = element.getAttribute("data-zf");
    if (name && !(until && element.contains(until))) names.push({ element, name });
    element = element.parentElement?.closest("[data-zf]") ?? null;
  }
  return names;
}

function listen() {
  if (listening) return;
  listening = true;
  document.addEventListener(
    "click",
    (event) => {
      for (const { name } of namesOf(event.target)) emitThemeEvent("click", name);
    },
    true,
  );
  document.addEventListener(
    "mouseover",
    (event) => {
      for (const { name } of namesOf(event.target, event.relatedTarget as Node | null)) emitThemeEvent("hover", name);
    },
    true,
  );
  document.addEventListener(
    "focusin",
    (event) => {
      for (const { name } of namesOf(event.target, event.relatedTarget as Node | null)) emitThemeEvent("focus", name);
    },
    true,
  );
  // Browsers may refuse to start audio before the first interaction: retry the ambience then.
  document.addEventListener(
    "pointerdown",
    () => {
      if (currentView && ambience?.audio.paused) {
        const view = currentView;
        stopAmbience(0);
        updateAmbience(view);
      }
    },
    true,
  );
}

/** Use the hooks of a theme; `null` stops every sound and hook. */
export function setThemeHooks(next: ThemeHooks | null) {
  stopSounds();
  stopAmbience(0);
  for (const timer of variantTimers.values()) window.clearTimeout(timer);
  variantTimers.clear();
  for (const element of document.querySelectorAll("[data-zf-variant]")) element.removeAttribute("data-zf-variant");
  hooks = next && (next.on.length || Object.keys(next.ambience).length) ? next : null;
  if (hooks) listen();
  if (currentView) updateAmbience(currentView);
}

/**
 * Set the volume of the theme sounds.
 *
 * @param level - From 0 (silent) to 100.
 */
export function setThemeVolume(level: number) {
  volume = Math.min(100, Math.max(0, level)) / 100;
  for (const audio of playing) audio.volume = Math.min(1, audio.volume);
  if (volume <= 0) {
    stopSounds();
    stopAmbience(0);
  } else if (ambience) {
    ambience.audio.volume = ambience.volume * volume;
  } else if (currentView) {
    updateAmbience(currentView);
  }
}
