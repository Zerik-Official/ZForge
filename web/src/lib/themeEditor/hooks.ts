/**
 * Runs the hooks of the theme in the editor preview, like the launcher does: sounds,
 * animations and variants on clicks, hovers, focus and view changes, and the ambience of each
 * view. Sounds play at the volume the launcher uses by default (60 %).
 */

import { TARGETED_EVENTS, type ThemeEvent } from "./schema";
import { elementSelector } from "./styles";
import type { HookAction, ThemeDraft } from "./types";

/** Volume of the theme sounds in a launcher with the default settings. */
const DEFAULT_VOLUME = 0.6;

/** Plays the hooks of a theme inside a preview root. */
export class HookRunner {
  private playing = new Set<HTMLAudioElement>();
  private ambience: { view: string; audio: HTMLAudioElement } | null = null;
  private draft: ThemeDraft | null = null;
  private root: ShadowRoot | null = null;

  /** Use another theme or preview root. */
  update(draft: ThemeDraft, root: ShadowRoot | null) {
    this.draft = draft;
    this.root = root;
  }

  private url(file: string): string | null {
    return this.draft?.assets[file]?.url ?? null;
  }

  private play(file: string, volume: number) {
    const address = this.url(file);
    if (!address) return;
    const audio = new Audio(address);
    audio.volume = Math.min(1, Math.max(0, volume * DEFAULT_VOLUME));
    this.playing.add(audio);
    audio.addEventListener("ended", () => this.playing.delete(audio));
    audio.play().catch(() => this.playing.delete(audio));
  }

  private targets(name: string): HTMLElement[] {
    return this.root ? [...this.root.querySelectorAll<HTMLElement>(elementSelector(name))] : [];
  }

  private run(action: HookAction) {
    if (action.sound) this.play(action.sound.file, action.sound.volume ?? 1);
    if (action.stopSounds) this.stopSounds();
    if (action.animate) {
      const { target, animation, duration } = action.animate;
      for (const element of this.targets(target)) {
        element.style.animation = "none";
        void element.offsetWidth;
        element.style.animation = `${animation} ${duration}ms`;
        window.setTimeout(() => {
          if (element.style.animation.startsWith(animation)) element.style.animation = "";
        }, duration);
      }
    }
    if (action.variant) {
      const { target, variant, duration } = action.variant;
      for (const element of this.targets(target)) {
        const current = new Set((element.getAttribute("data-zf-variant") ?? "").split(" ").filter(Boolean));
        current.add(variant);
        element.setAttribute("data-zf-variant", [...current].join(" "));
        if (duration !== null && duration !== undefined) {
          window.setTimeout(() => {
            const left = (element.getAttribute("data-zf-variant") ?? "").split(" ").filter((name) => name && name !== variant);
            if (left.length) element.setAttribute("data-zf-variant", left.join(" "));
            else element.removeAttribute("data-zf-variant");
          }, duration);
        }
      }
    }
  }

  /** Run the hooks of an event, with the element name or the value it is about. */
  emit(event: ThemeEvent, value?: string) {
    if (!this.draft) return;
    const targeted = TARGETED_EVENTS.includes(event);
    for (const rule of this.draft.events.on) {
      if (rule.event !== event) continue;
      if (targeted ? rule.target !== value : rule.value && !(value === rule.value || value?.startsWith(`${rule.value}.`))) continue;
      for (const action of rule.do) this.run(action);
    }
  }

  /** Start the ambience of a view, or stop it when the view has none. */
  setView(view: string) {
    let key: string | null = view;
    let entry = null;
    while (key && !entry) {
      entry = this.draft?.events.ambience[key] ?? null;
      if (!entry) key = key.includes(".") ? key.slice(0, key.lastIndexOf(".")) : null;
    }
    if (this.ambience && key && this.ambience.view === key) return;
    this.stopAmbience();
    const address = entry ? this.url(entry.file) : null;
    if (!entry || !address || !key) return;
    const audio = new Audio(address);
    audio.loop = true;
    audio.volume = Math.min(1, Math.max(0, (entry.volume ?? 1) * DEFAULT_VOLUME));
    this.ambience = { view: key, audio };
    audio.play().catch(() => undefined);
  }

  private stopAmbience() {
    this.ambience?.audio.pause();
    this.ambience = null;
  }

  /** Stop the sounds started by hooks. */
  stopSounds() {
    for (const audio of this.playing) audio.pause();
    this.playing.clear();
  }

  /** Stop every sound and remove the variants hooks turned on. */
  stop() {
    this.stopSounds();
    this.stopAmbience();
    for (const element of this.root?.querySelectorAll("[data-zf-variant]") ?? []) element.removeAttribute("data-zf-variant");
  }
}
