import { useMemo, useRef, useState, type DragEvent } from "react";
import { FaPlay, FaPlus, FaStop, FaTrash, FaUpload } from "react-icons/fa6";
import enLocale from "../../../../app/src/locales/en.json?raw";
import esLocale from "../../../../app/src/locales/es.json?raw";
import { fill, type Lang } from "@/lib/i18n";
import {
  CLASSES,
  COLOR_TOKENS,
  ELEMENT_GROUPS,
  ELEMENT_NAMES,
  IMAGE_EXTENSIONS,
  NOTIFICATION_KINDS,
  SESSION_PHASES,
  SIZE_TOKENS,
  SOUND_EXTENSIONS,
  TARGETED_EVENTS,
  THEME_EVENTS,
  VIEWS,
  checkThemeCss,
  extensionOf,
  validColor,
  validCssValue,
  type ThemeEvent,
} from "@/lib/themeEditor/schema";
import type { ThemeProblem } from "@/lib/themeEditor/io";
import type { EditorMessages } from "@/lib/themeEditor/messages";
import { isEmptyLook } from "@/lib/themeEditor/styles";
import type { HookAction, HookRule, ThemeDraft, ThemeIcons } from "@/lib/themeEditor/types";
import { AssetSelect, ColorField, Field, Help, NumberField, SelectField, TextField } from "./controls";
import { BUTTON, INPUT } from "./ui";

/** Change the theme: the function gets a copy it may change. */
export type Mutate = (change: (draft: ThemeDraft) => void) => void;

const PANEL = "flex flex-col gap-4 p-4";
const CARD = "rounded-lg border border-white/8 bg-basalt-900/60 p-3";
const TITLE = "text-[12px] font-semibold tracking-wide text-bone-soft uppercase";

function assetsOf(draft: ThemeDraft, extensions: string[]) {
  return Object.values(draft.assets)
    .filter((asset) => extensions.includes(extensionOf(asset.path)))
    .sort((a, b) => a.path.localeCompare(b.path));
}

/** Every named element, grouped, with a mark on the styled ones. */
export function ElementsPanel({ draft, m, picked, onPick }: { draft: ThemeDraft; m: EditorMessages; picked: string | null; onPick: (name: string) => void }) {
  return (
    <div className={PANEL}>
      <Help>{m.actions.pickHint}</Help>
      {ELEMENT_GROUPS.map((group) => (
        <div key={group.id}>
          <h3 className={TITLE}>{m.groups[group.id]}</h3>
          <ul className="mt-1.5 flex flex-col">
            {group.names.map((name) => {
              const styled = !isEmptyLook(draft.elements[name]);
              return (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => onPick(name)}
                    className={`flex w-full items-center justify-between rounded-md px-2 py-1 text-left font-mono text-[12.5px] transition-colors cursor-pointer ${
                      picked === name ? "bg-rune/15 text-rune" : "text-bone-soft hover:bg-white/5"
                    }`}
                  >
                    {name}
                    {styled ? <span className="h-1.5 w-1.5 rounded-full bg-rune" title={m.inspector.styled} /> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Color and size tokens. */
export function TokensPanel({ draft, m, mutate }: { draft: ThemeDraft; m: EditorMessages; mutate: Mutate }) {
  function setToken(group: "colors" | "sizes", name: string, value: string) {
    mutate((next) => {
      if (value) next[group][name] = value;
      else delete next[group][name];
    });
  }
  return (
    <div className={PANEL}>
      <Help>{m.tokens.help}</Help>
      <h3 className={TITLE}>{m.tokens.colors}</h3>
      {Object.entries(COLOR_TOKENS).map(([name, fallback]) => (
        <ColorField
          key={name}
          label={`--${name}`}
          value={draft.colors[name]}
          placeholder={fallback}
          check={validColor}
          error={m.tokens.invalid}
          onChange={(value) => setToken("colors", name, value)}
        />
      ))}
      <h3 className={`${TITLE} mt-2`}>{m.tokens.sizes}</h3>
      {Object.entries(SIZE_TOKENS).map(([name, fallback]) => (
        <TextField
          key={name}
          label={`--${name}`}
          value={draft.sizes[name]}
          placeholder={fallback}
          check={validCssValue}
          error={m.inspector.invalid}
          onChange={(value) => setToken("sizes", name, value)}
        />
      ))}
    </div>
  );
}

/** Plays one sound at a time for the file lists. */
function useSoundPreview() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  function toggle(path: string, url: string) {
    audio.current?.pause();
    if (playing === path) {
      setPlaying(null);
      return;
    }
    const next = new Audio(url);
    next.volume = 0.6;
    next.addEventListener("ended", () => setPlaying(null));
    void next.play().catch(() => setPlaying(null));
    audio.current = next;
    setPlaying(path);
  }
  return { playing, toggle };
}

/** Images and sounds of the theme. */
export function FilesPanel({
  draft,
  m,
  onAdd,
  onRemove,
  notice,
}: {
  draft: ThemeDraft;
  m: EditorMessages;
  onAdd: (files: File[]) => void;
  onRemove: (path: string) => void;
  notice: string | null;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const { playing, toggle } = useSoundPreview();
  const images = assetsOf(draft, IMAGE_EXTENSIONS);
  const sounds = assetsOf(draft, SOUND_EXTENSIONS);
  const accept = [...IMAGE_EXTENSIONS, ...SOUND_EXTENSIONS].map((extension) => `.${extension}`).join(",");

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    onAdd([...event.dataTransfer.files]);
  }

  return (
    <div className={PANEL}>
      <Help>{m.files.help}</Help>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={`flex flex-col items-center gap-2 rounded-lg border border-dashed p-4 transition-colors ${over ? "border-rune bg-rune/8" : "border-white/15"}`}
      >
        <button type="button" className={BUTTON} onClick={() => input.current?.click()}>
          <FaUpload /> {m.files.add}
        </button>
        <span className="text-[11.5px] text-ash">{m.files.drop}</span>
        <input
          ref={input}
          type="file"
          multiple
          accept={accept}
          className="hidden"
          onChange={(event) => {
            onAdd([...(event.target.files ?? [])]);
            event.target.value = "";
          }}
        />
      </div>
      {notice ? <p className="text-[12px] text-ember">{notice}</p> : null}

      <h3 className={TITLE}>{m.files.images}</h3>
      {images.length ? (
        <ul className="grid grid-cols-2 gap-2">
          {images.map((asset) => (
            <li key={asset.path} className={`${CARD} flex flex-col gap-2 p-2`}>
              <div className="flex h-20 items-center justify-center rounded bg-[repeating-conic-gradient(#1b1f1d_0_25%,#222624_0_50%)] bg-[length:14px_14px]">
                {extensionOf(asset.path) === "blp" ? (
                  <span className="text-[11px] text-ash">BLP</span>
                ) : (
                  <img src={asset.url} alt="" className="max-h-full max-w-full object-contain" />
                )}
              </div>
              <div className="flex items-center gap-1">
                <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-bone-soft" title={asset.path}>
                  {asset.path.slice(asset.path.indexOf("/") + 1)}
                </span>
                <button type="button" className="p-1 text-ash hover:text-ember cursor-pointer" aria-label={m.actions.remove} onClick={() => onRemove(asset.path)}>
                  <FaTrash />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[12px] text-ash-dark">{m.files.empty}</p>
      )}

      <h3 className={TITLE}>{m.files.sounds}</h3>
      {sounds.length ? (
        <ul className="flex flex-col gap-1.5">
          {sounds.map((asset) => (
            <li key={asset.path} className={`${CARD} flex items-center gap-2 py-2`}>
              <button
                type="button"
                className={BUTTON}
                aria-label={playing === asset.path ? m.actions.stop : m.actions.play}
                onClick={() => toggle(asset.path, asset.url)}
              >
                {playing === asset.path ? <FaStop /> : <FaPlay />}
              </button>
              <span className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-bone-soft" title={asset.path}>
                {asset.path.slice(asset.path.indexOf("/") + 1)}
              </span>
              <button type="button" className="p-1 text-ash hover:text-ember cursor-pointer" aria-label={m.actions.remove} onClick={() => onRemove(asset.path)}>
                <FaTrash />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[12px] text-ash-dark">{m.files.empty}</p>
      )}

      {Object.keys(draft.otherFiles).length ? (
        <>
          <h3 className={TITLE}>{m.files.other}</h3>
          <ul className="font-mono text-[11.5px] text-ash">
            {Object.keys(draft.otherFiles).map((path) => (
              <li key={path}>{path}</li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

/** Suggested values of an event. */
function valuesFor(event: ThemeEvent): string[] {
  if (event === "view") return VIEWS;
  if (event === "session") return SESSION_PHASES;
  if (event === "notification") return NOTIFICATION_KINDS;
  return [];
}

type ActionKind = "sound" | "stopSounds" | "animate" | "variant";

function kindOf(action: HookAction): ActionKind {
  if (action.stopSounds) return "stopSounds";
  if (action.animate) return "animate";
  if (action.variant) return "variant";
  return "sound";
}

function newAction(kind: ActionKind, target: string): HookAction {
  if (kind === "stopSounds") return { stopSounds: true };
  if (kind === "animate") return { animate: { target, animation: "", duration: 400 } };
  if (kind === "variant") return { variant: { target, variant: "", duration: 1000 } };
  return { sound: { file: "", volume: 0.8 } };
}

/** Hooks and ambience. */
export function EventsPanel({ draft, m, mutate, onTest }: { draft: ThemeDraft; m: EditorMessages; mutate: Mutate; onTest: (rule: HookRule) => void }) {
  const sounds = assetsOf(draft, SOUND_EXTENSIONS);
  const elementOptions = ELEMENT_NAMES.map((name) => ({ value: name, label: name }));
  const animations = [...draft.css.matchAll(/@keyframes\s+([A-Za-z0-9_-]+)/g)].map((match) => match[1]);

  function setRule(index: number, change: (rule: HookRule) => void) {
    mutate((next) => change(next.events.on[index]));
  }

  function setAction(index: number, at: number, change: (action: HookAction) => void) {
    mutate((next) => change(next.events.on[index].do[at]));
  }

  return (
    <div className={PANEL}>
      <Help>{m.events.help}</Help>
      <h3 className={TITLE}>{m.events.rules}</h3>
      {draft.events.on.map((rule, index) => {
        const targeted = TARGETED_EVENTS.includes(rule.event);
        return (
          <div key={index} className={`${CARD} flex flex-col gap-2.5`}>
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <SelectField
                  label={m.events.event}
                  value={rule.event}
                  options={THEME_EVENTS.map((event) => ({ value: event, label: m.events.names[event] }))}
                  onChange={(value) =>
                    setRule(index, (next) => {
                      next.event = value as ThemeEvent;
                      if (TARGETED_EVENTS.includes(next.event)) {
                        next.target = next.target ?? "home.play";
                        delete next.value;
                      } else {
                        delete next.target;
                      }
                    })
                  }
                />
              </div>
              <button type="button" className={BUTTON} onClick={() => onTest(rule)}>
                <FaPlay /> {m.events.test}
              </button>
              <button type="button" className={BUTTON} aria-label={m.actions.remove} onClick={() => mutate((next) => void next.events.on.splice(index, 1))}>
                <FaTrash />
              </button>
            </div>
            {targeted ? (
              <SelectField label={m.events.target} value={rule.target ?? ""} options={elementOptions} onChange={(value) => setRule(index, (next) => (next.target = value))} />
            ) : (
              <TextField
                label={m.events.value}
                value={rule.value}
                placeholder={m.events.anyValue}
                suggestions={valuesFor(rule.event)}
                onChange={(value) =>
                  setRule(index, (next) => {
                    if (value) next.value = value;
                    else delete next.value;
                  })
                }
              />
            )}
            <span className="text-[11.5px] font-medium text-ash">{m.events.actions}</span>
            {rule.do.map((action, at) => {
              const kind = kindOf(action);
              return (
                <div key={at} className="flex flex-col gap-2 rounded-md border border-white/6 p-2.5">
                  <div className="flex items-end gap-2">
                    <div className="min-w-0 flex-1">
                      <SelectField
                        label=""
                        value={kind}
                        options={(["sound", "stopSounds", "animate", "variant"] as const).map((value) => ({ value, label: m.events.actionNames[value] }))}
                        onChange={(value) => mutate((next) => (next.events.on[index].do[at] = newAction(value as ActionKind, rule.target ?? "home.play")))}
                      />
                    </div>
                    <button
                      type="button"
                      className={BUTTON}
                      aria-label={m.actions.remove}
                      onClick={() => mutate((next) => void next.events.on[index].do.splice(at, 1))}
                    >
                      <FaTrash />
                    </button>
                  </div>
                  {action.sound ? (
                    <div className="grid grid-cols-[1fr_88px] gap-2">
                      <AssetSelect
                        label={m.events.file}
                        value={action.sound.file}
                        assets={sounds}
                        none={m.inspector.none}
                        onChange={(file) => setAction(index, at, (next) => (next.sound = { ...next.sound!, file: file ?? "" }))}
                      />
                      <NumberField
                        label={m.events.volume}
                        value={action.sound.volume ?? 1}
                        min={0}
                        max={1}
                        step={0.05}
                        onChange={(volume) => setAction(index, at, (next) => (next.sound = { ...next.sound!, volume: volume ?? 1 }))}
                      />
                    </div>
                  ) : null}
                  {action.animate ? (
                    <>
                      <SelectField
                        label={m.events.target}
                        value={action.animate.target}
                        options={elementOptions}
                        onChange={(target) => setAction(index, at, (next) => (next.animate = { ...next.animate!, target }))}
                      />
                      <div className="grid grid-cols-[1fr_96px] gap-2">
                        <TextField
                          label={m.events.animation}
                          value={action.animate.animation}
                          suggestions={animations}
                          onChange={(animation) => setAction(index, at, (next) => (next.animate = { ...next.animate!, animation }))}
                        />
                        <NumberField
                          label={m.events.duration}
                          value={action.animate.duration}
                          step={50}
                          onChange={(duration) => setAction(index, at, (next) => (next.animate = { ...next.animate!, duration: duration ?? 0 }))}
                        />
                      </div>
                    </>
                  ) : null}
                  {action.variant ? (
                    <>
                      <SelectField
                        label={m.events.target}
                        value={action.variant.target}
                        options={elementOptions}
                        onChange={(target) => setAction(index, at, (next) => (next.variant = { ...next.variant!, target, variant: "" }))}
                      />
                      {Object.keys(draft.elements[action.variant.target]?.variants ?? {}).length ? (
                        <div className="grid grid-cols-[1fr_96px] gap-2">
                          <SelectField
                            label={m.events.variant}
                            value={action.variant.variant}
                            options={[
                              { value: "", label: "—" },
                              ...Object.keys(draft.elements[action.variant.target]?.variants ?? {}).map((value) => ({ value, label: value })),
                            ]}
                            onChange={(variant) => setAction(index, at, (next) => (next.variant = { ...next.variant!, variant }))}
                          />
                          <NumberField
                            label={m.events.duration}
                            value={action.variant.duration ?? null}
                            step={100}
                            placeholder={m.events.keepOn}
                            onChange={(duration) => setAction(index, at, (next) => (next.variant = { ...next.variant!, duration }))}
                          />
                        </div>
                      ) : (
                        <p className="text-[11.5px] text-ember">{m.events.noVariants}</p>
                      )}
                    </>
                  ) : null}
                </div>
              );
            })}
            <button
              type="button"
              className={`${BUTTON} self-start`}
              onClick={() => mutate((next) => void next.events.on[index].do.push(newAction("sound", rule.target ?? "home.play")))}
            >
              <FaPlus /> {m.events.addAction}
            </button>
          </div>
        );
      })}
      <button
        type="button"
        className={`${BUTTON} self-start`}
        onClick={() => mutate((next) => void next.events.on.push({ event: "click", target: "home.play", do: [newAction("sound", "home.play")] }))}
      >
        <FaPlus /> {m.events.addRule}
      </button>

      <h3 className={`${TITLE} mt-2`}>{m.events.ambience}</h3>
      <Help>{m.events.ambienceHelp}</Help>
      {Object.entries(draft.events.ambience).map(([view, ambience]) => (
        <div key={view} className={`${CARD} flex flex-col gap-2`}>
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <SelectField
                label={m.events.view}
                value={view}
                options={VIEWS.map((value) => ({ value, label: value }))}
                onChange={(value) =>
                  mutate((next) => {
                    if (value === view || next.events.ambience[value]) return;
                    next.events.ambience[value] = next.events.ambience[view];
                    delete next.events.ambience[view];
                  })
                }
              />
            </div>
            <button type="button" className={BUTTON} aria-label={m.actions.remove} onClick={() => mutate((next) => void delete next.events.ambience[view])}>
              <FaTrash />
            </button>
          </div>
          <AssetSelect
            label={m.events.file}
            value={ambience.file}
            assets={sounds}
            none={m.inspector.none}
            onChange={(file) => mutate((next) => (next.events.ambience[view].file = file ?? ""))}
          />
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label={m.events.volume}
              value={ambience.volume ?? 1}
              min={0}
              max={1}
              step={0.05}
              onChange={(volume) => mutate((next) => (next.events.ambience[view].volume = volume ?? 1))}
            />
            <NumberField
              label={m.events.fade}
              value={ambience.fade ?? 0}
              step={100}
              onChange={(fade) => mutate((next) => (next.events.ambience[view].fade = fade ?? 0))}
            />
          </div>
        </div>
      ))}
      <button
        type="button"
        className={`${BUTTON} self-start`}
        disabled={VIEWS.every((view) => draft.events.ambience[view])}
        onClick={() =>
          mutate((next) => {
            const view = VIEWS.find((candidate) => !next.events.ambience[candidate]);
            if (view) next.events.ambience[view] = { file: "", volume: 0.4, fade: 800 };
          })
        }
      >
        <FaPlus /> {m.events.addAmbience}
      </button>
    </div>
  );
}

/** One map of icons: a key from a list and an image. */
function IconMap({
  title,
  group,
  keys,
  draft,
  m,
  mutate,
  free,
}: {
  title: string;
  group: keyof ThemeIcons;
  keys: { value: string; label: string }[];
  draft: ThemeDraft;
  m: EditorMessages;
  mutate: Mutate;
  free?: boolean;
}) {
  const [key, setKey] = useState("");
  const images = assetsOf(draft, IMAGE_EXTENSIONS);
  const entries = Object.entries(draft.icons[group]);
  const available = keys.filter((option) => !(option.value in draft.icons[group]));
  const newKey = free ? key.trim() : key || available[0]?.value || "";
  return (
    <div className="flex flex-col gap-2">
      <h3 className={TITLE}>{title}</h3>
      {entries.map(([entry, file]) => (
        <div key={entry} className="flex items-end gap-2">
          <span className="w-28 shrink-0 truncate pb-2 font-mono text-[12px] text-bone-soft" title={entry}>
            {keys.find((option) => option.value === entry)?.label ?? entry}
          </span>
          <div className="min-w-0 flex-1">
            <AssetSelect label="" value={file} assets={images} none={m.inspector.none} onChange={(value) => mutate((next) => (next.icons[group][entry] = value ?? ""))} />
          </div>
          <button type="button" className={BUTTON} aria-label={m.actions.remove} onClick={() => mutate((next) => void delete next.icons[group][entry])}>
            <FaTrash />
          </button>
        </div>
      ))}
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          {free ? (
            <Field label={m.icons.key}>
              <input className={INPUT} value={key} placeholder="4-1" onChange={(event) => setKey(event.target.value)} />
            </Field>
          ) : (
            <SelectField label={m.icons.key} value={newKey} options={available} onChange={setKey} />
          )}
        </div>
        <button
          type="button"
          className={BUTTON}
          disabled={!newKey || newKey in draft.icons[group]}
          onClick={() => {
            mutate((next) => (next.icons[group][newKey] = ""));
            setKey("");
          }}
        >
          <FaPlus /> {m.actions.add}
        </button>
      </div>
    </div>
  );
}

/** Class icons, portraits and notification images. */
export function IconsPanel({ draft, m, mutate }: { draft: ThemeDraft; m: EditorMessages; mutate: Mutate }) {
  return (
    <div className={PANEL}>
      <Help>{m.icons.help}</Help>
      <IconMap
        title={m.icons.notifications}
        group="notifications"
        keys={NOTIFICATION_KINDS.map((kind) => ({ value: kind, label: kind }))}
        draft={draft}
        m={m}
        mutate={mutate}
      />
      <IconMap
        title={m.icons.classes}
        group="classes"
        keys={Object.entries(CLASSES).map(([value, label]) => ({ value, label: `${value} · ${label}` }))}
        draft={draft}
        m={m}
        mutate={mutate}
      />
      <IconMap title={m.icons.portraits} group="portraits" keys={[]} draft={draft} m={m} mutate={mutate} free />
    </div>
  );
}

/** Every text of a launcher locale file, by dotted key. */
function flatten(value: unknown, prefix = "", into: Record<string, string> = {}): Record<string, string> {
  if (typeof value === "string") into[prefix] = value;
  else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) flatten(child, prefix ? `${prefix}.${key}` : key, into);
  }
  return into;
}

const LAUNCHER_TEXTS: Record<"en" | "es", Record<string, string>> = {
  en: flatten(JSON.parse(enLocale)),
  es: flatten(JSON.parse(esLocale)),
};

/** Text overrides by translation key. */
export function TextsPanel({ draft, m, mutate, lang }: { draft: ThemeDraft; m: EditorMessages; mutate: Mutate; lang: Lang }) {
  const [language, setLanguage] = useState<"en" | "es">(lang);
  const [query, setQuery] = useState("");
  const texts = LAUNCHER_TEXTS[language];
  const overrides = draft.texts[language];
  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (needle.length < 2) return [];
    return Object.entries(texts)
      .filter(([key, text]) => !(key in overrides) && (key.toLowerCase().includes(needle) || text.toLowerCase().includes(needle)))
      .slice(0, 40);
  }, [query, texts, overrides]);

  function setText(key: string, value: string | null) {
    mutate((next) => {
      if (value === null) delete next.texts[language][key];
      else next.texts[language][key] = value;
    });
  }

  const row = (key: string, value: string | undefined) => (
    <div key={key} className={`${CARD} flex flex-col gap-1.5 py-2`}>
      <div className="flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate text-[11px] text-rune" title={key}>
          {key}
        </code>
        {value !== undefined ? (
          <button type="button" className="p-1 text-ash hover:text-ember cursor-pointer" aria-label={m.actions.remove} onClick={() => setText(key, null)}>
            <FaTrash />
          </button>
        ) : null}
      </div>
      <p className="text-[11.5px] text-ash">{texts[key] ?? "—"}</p>
      <input
        className={INPUT}
        value={value ?? ""}
        placeholder={m.texts.yours}
        onChange={(event) => setText(key, event.target.value)}
      />
    </div>
  );

  return (
    <div className={PANEL}>
      <Help>{m.texts.help}</Help>
      <div className="flex gap-1.5">
        {(["en", "es"] as const).map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setLanguage(code)}
            className={`rounded-md px-2.5 py-1 text-[12px] cursor-pointer ${code === language ? "bg-rune text-on-rune" : "bg-basalt-700 text-bone-soft hover:bg-basalt-600"}`}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
      {Object.keys(overrides).length ? (
        <>
          <h3 className={TITLE}>{m.texts.overridden}</h3>
          {Object.entries(overrides).map(([key, value]) => row(key, value))}
        </>
      ) : null}
      <input className={INPUT} value={query} placeholder={m.texts.search} onChange={(event) => setQuery(event.target.value)} />
      {query.trim().length >= 2 && !results.length ? <p className="text-[12px] text-ash-dark">{m.texts.noResults}</p> : null}
      {results.map(([key]) => row(key, undefined))}
    </div>
  );
}

/** The custom stylesheet. */
export function CssPanel({ draft, m, mutate }: { draft: ThemeDraft; m: EditorMessages; mutate: Mutate }) {
  const problem = draft.css.trim() ? checkThemeCss(draft.css) : null;
  return (
    <div className={`${PANEL} h-full`}>
      <Help>{m.css.help}</Help>
      <textarea
        className={`${INPUT} min-h-[420px] flex-1 resize-y font-mono text-[12px] leading-relaxed`}
        spellCheck={false}
        value={draft.css}
        placeholder={'@keyframes glow {\n  from { opacity: 0.6; }\n  to { opacity: 1; }\n}\n\n[data-zf="home.play"] {\n  animation: glow 1.5s infinite alternate;\n}'}
        onChange={(event) => mutate((next) => (next.css = event.target.value))}
      />
      {draft.css.trim() ? (
        <p className={`text-[12px] ${problem ? "text-ember" : "text-rune"}`}>{problem ?? m.css.valid}</p>
      ) : null}
    </div>
  );
}

/** Name, author and the problems that would stop the launcher from loading the theme. */
export function ThemePanel({ draft, m, mutate, problems }: { draft: ThemeDraft; m: EditorMessages; mutate: Mutate; problems: ThemeProblem[] }) {
  const meta = draft.meta;
  const kept = Object.keys(draft.manifestExtra);
  return (
    <div className={PANEL}>
      <TextField
        label={m.theme.id}
        value={meta.id}
        hint={m.theme.idHelp}
        onChange={(id) => mutate((next) => (next.meta.id = id.toLowerCase().replace(/[^a-z0-9_-]/g, "")))}
      />
      <TextField label={m.theme.name} value={meta.name} onChange={(name) => mutate((next) => (next.meta.name = name))} />
      <div className="grid grid-cols-2 gap-2">
        <TextField label={m.theme.author} value={meta.author} onChange={(author) => mutate((next) => (next.meta.author = author))} />
        <TextField label={m.theme.version} value={meta.version} onChange={(version) => mutate((next) => (next.meta.version = version))} />
      </div>
      <Field label={m.theme.description}>
        <textarea
          className={`${INPUT} min-h-20 resize-y`}
          value={meta.description}
          onChange={(event) => mutate((next) => (next.meta.description = event.target.value))}
        />
      </Field>
      {kept.length ? <p className="text-[12px] text-ash">{fill(m.theme.kept, { fields: kept.join(", ") })}</p> : null}
      <h3 className={TITLE}>{m.theme.problems}</h3>
      {problems.length ? (
        <ul className="flex flex-col gap-1.5">
          {problems.map((problem, index) => (
            <li key={index} className="rounded-md border border-ember/30 bg-ember/8 px-2.5 py-1.5 text-[12px] text-bone-soft">
              <code className="text-ember">{problem.where}</code> · {m.problems[problem.code]}
              {problem.detail ? <span className="text-ash">: {problem.detail}</span> : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[12px] text-rune">{m.theme.noProblems}</p>
      )}
    </div>
  );
}
