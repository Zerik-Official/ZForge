import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaArrowPointer, FaDownload, FaFileImport, FaHandPointer, FaPlus, FaWandMagicSparkles } from "react-icons/fa6";
import { LauncherMock, type MockView } from "@/components/themeEditor/LauncherMock";
import { Inspector, type LookLayer } from "@/components/themeEditor/Inspector";
import { CssPanel, ElementsPanel, EventsPanel, FilesPanel, IconsPanel, TextsPanel, ThemePanel, TokensPanel, type Mutate } from "@/components/themeEditor/Panels";
import { BUTTON } from "@/components/themeEditor/ui";
import { fill, useLang } from "@/lib/i18n";
import { usePageMeta } from "@/lib/seo";
import { HookRunner } from "@/lib/themeEditor/hooks";
import { checkDraft, exportTheme, importTheme, loadForgeExample, makeAsset, releaseAssets } from "@/lib/themeEditor/io";
import { editorMessages } from "@/lib/themeEditor/messages";
import { IMAGE_EXTENSIONS, SOUND_EXTENSIONS, extensionOf, safeFileName } from "@/lib/themeEditor/schema";
import { elementsCss, previewThemeCss } from "@/lib/themeEditor/styles";
import { emptyDraft, type ElementStyle, type HookRule, type ThemeDraft } from "@/lib/themeEditor/types";

type Tab = "elements" | "tokens" | "files" | "events" | "icons" | "texts" | "css" | "theme";

const TABS: Tab[] = ["elements", "tokens", "files", "events", "icons", "texts", "css", "theme"];
const VIEWS: MockView[] = ["home", "games", "addons", "settings", "modal", "splash"];

/** The view of the preview that shows an element, or `null` when every view shows it. */
function viewOf(name: string, current: MockView): MockView | null {
  if (name === "home" || name.startsWith("home.") || name === "tooltip") return "home";
  if (name.startsWith("games.")) return "games";
  if (name.startsWith("addons.")) return "addons";
  if (name.startsWith("settings.") || name === "button.danger" || name === "sidebar.subitem") return "settings";
  if (name.startsWith("modal")) return "modal";
  if (name.startsWith("splash")) return "splash";
  if (name.startsWith("button.") || name === "input") return ["addons", "settings", "modal"].includes(current) ? null : "settings";
  return null;
}

/** Names of the files a theme refers to. */
function usesFile(draft: ThemeDraft, path: string): boolean {
  const { assets: _assets, otherFiles: _other, ...rest } = draft;
  void _assets;
  void _other;
  return JSON.stringify(rest).includes(JSON.stringify(path));
}

/** Save a file to the computer of the visitor. */
function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Theme editor: a preview of the launcher where any named element can be picked and styled,
 * with panels for tokens, files, hooks, icons, texts and CSS, and export to a theme zip.
 */
export function ThemeEditor() {
  const { lang } = useLang();
  const m = editorMessages(lang);
  usePageMeta({ title: m.title, description: m.description, path: "/theme-editor", lang });

  const [draft, setDraft] = useState<ThemeDraft>(emptyDraft);
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<Tab>("elements");
  const [view, setView] = useState<MockView>("home");
  const [picked, setPicked] = useState<string | null>("home.play");
  const [layer, setLayer] = useState<LookLayer>({ kind: "base" });
  const [picking, setPicking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileNotice, setFileNotice] = useState<string | null>(null);
  const zipInput = useRef<HTMLInputElement>(null);
  const runner = useRef(new HookRunner());
  const root = useRef<ShadowRoot | null>(null);
  const draftRef = useRef(draft);

  const mutate: Mutate = useCallback((change) => {
    setDraft((previous) => {
      const { assets, otherFiles, ...rest } = previous;
      const next = { ...structuredClone(rest), assets: { ...assets }, otherFiles: { ...otherFiles } } as ThemeDraft;
      change(next);
      return next;
    });
    setDirty(true);
  }, []);

  const onStyle = useCallback(
    (name: string, change: (style: ElementStyle) => void) =>
      mutate((next) => {
        const style = next.elements[name] ?? {};
        change(style);
        next.elements[name] = style;
      }),
    [mutate],
  );

  useEffect(() => {
    draftRef.current = draft;
    runner.current.update(draft, root.current);
  }, [draft]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    const current = runner.current;
    return () => {
      current.stop();
      releaseAssets(draftRef.current);
    };
  }, []);

  useEffect(() => {
    if (picking) runner.current.stop();
    else runner.current.setView(view === "settings" ? "settings.appearance" : view === "modal" || view === "splash" ? "home" : view);
  }, [picking, view]);

  const onRoot = useCallback((shadow: ShadowRoot | null) => {
    root.current = shadow;
    runner.current.update(draftRef.current, shadow);
  }, []);

  const problems = useMemo(() => checkDraft(draft), [draft]);
  const css = useMemo(() => {
    const resolve = (path: string) => draft.assets[path]?.url ?? null;
    return [elementsCss(draft.elements, resolve), draft.css.trim() ? previewThemeCss(draft.css, resolve) : ""].filter(Boolean).join("\n\n");
  }, [draft.elements, draft.css, draft.assets]);
  const tokens = useMemo(() => ({ ...draft.colors, ...draft.sizes }), [draft.colors, draft.sizes]);

  function pick(name: string) {
    setPicked(name);
    setLayer({ kind: "base" });
    const target = viewOf(name, view);
    if (target && target !== view) setView(target);
  }

  function replace(next: ThemeDraft) {
    runner.current.stop();
    releaseAssets(draftRef.current);
    setDraft(next);
    setDirty(false);
    setLayer({ kind: "base" });
    setError(null);
    setFileNotice(null);
  }

  async function load(source: () => Promise<ThemeDraft>, message: string) {
    if (dirty && !window.confirm(m.actions.confirmLoad)) return;
    setBusy(true);
    try {
      replace(await source());
    } catch (cause) {
      setError(fill(message, { error: cause instanceof Error ? cause.message : String(cause) }));
    } finally {
      setBusy(false);
    }
  }

  async function exportZip() {
    if (problems.length) {
      setError(m.errors.exportProblems);
      setTab("theme");
      return;
    }
    setBusy(true);
    try {
      download(await exportTheme(draft), `${draft.meta.id}.zip`);
      setDirty(false);
      setError(null);
    } catch (cause) {
      setError(fill(m.errors.export, { error: cause instanceof Error ? cause.message : String(cause) }));
    } finally {
      setBusy(false);
    }
  }

  function addFiles(files: File[]) {
    const skipped: string[] = [];
    const added: [string, File][] = [];
    const taken = new Set(Object.keys(draft.assets));
    for (const file of files) {
      const extension = extensionOf(file.name);
      const folder = IMAGE_EXTENSIONS.includes(extension) ? "images" : SOUND_EXTENSIONS.includes(extension) ? "sounds" : null;
      if (!folder) {
        skipped.push(file.name);
        continue;
      }
      const name = safeFileName(file.name);
      let path = `${folder}/${name}`;
      for (let copy = 2; taken.has(path); copy += 1) path = `${folder}/${name.replace(/(\.[^.]+)$/, `-${copy}$1`)}`;
      taken.add(path);
      added.push([path, file]);
    }
    setFileNotice(skipped.length ? fill(m.files.skipped, { files: skipped.join(", ") }) : null);
    if (added.length) mutate((next) => added.forEach(([path, file]) => (next.assets[path] = makeAsset(path, file))));
  }

  function removeFile(path: string) {
    if (usesFile(draft, path) && !window.confirm(m.files.inUse)) return;
    const asset = draft.assets[path];
    mutate((next) => void delete next.assets[path]);
    if (asset) window.setTimeout(() => URL.revokeObjectURL(asset.url), 0);
  }

  function testRule(rule: HookRule) {
    if (rule.target && view !== viewOf(rule.target, view) && viewOf(rule.target, view)) setView(viewOf(rule.target, view) as MockView);
    window.setTimeout(() => {
      runner.current.update({ ...draftRef.current, events: { on: [rule], ambience: {} } }, root.current);
      runner.current.emit(rule.event, rule.target ?? rule.value ?? undefined);
      runner.current.update(draftRef.current, root.current);
    }, 50);
  }

  return (
    <section aria-labelledby="editor-title" className="mx-auto w-full max-w-[1800px] px-5 py-8">
      <header className="flex flex-wrap items-end gap-4 pb-6">
        <div className="min-w-0 flex-1">
          <h1 id="editor-title" className="font-wide text-3xl font-semibold text-bone">
            {m.title}
          </h1>
          <p className="mt-2 max-w-3xl text-[15px] text-bone-soft">{m.lead}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={BUTTON}
            disabled={busy}
            onClick={() => {
              if (!dirty || window.confirm(m.actions.confirmNew)) replace(emptyDraft());
            }}
          >
            <FaPlus /> {m.actions.new}
          </button>
          <button type="button" className={BUTTON} disabled={busy} onClick={() => zipInput.current?.click()}>
            <FaFileImport /> {m.actions.import}
          </button>
          <button type="button" className={BUTTON} disabled={busy} onClick={() => void load(loadForgeExample, m.errors.example)}>
            <FaWandMagicSparkles /> {m.actions.example}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void exportZip()}
            className="inline-flex items-center gap-2 rounded-md bg-rune px-3.5 py-1.5 text-[13px] font-semibold text-on-rune transition-colors hover:bg-rune-bright cursor-pointer disabled:opacity-50"
          >
            <FaDownload /> {busy ? m.actions.exporting : m.actions.export}
          </button>
          <input
            ref={zipInput}
            type="file"
            accept=".zip"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void load(() => importTheme(file), m.errors.import);
            }}
          />
        </div>
      </header>

      {error ? (
        <p role="alert" className="mb-4 rounded-md border border-ember/40 bg-ember/10 px-3 py-2 text-[13px] text-bone">
          {error}
        </p>
      ) : null}

      <p className="rounded-lg border border-white/8 bg-basalt-800 p-4 text-[14px] text-bone-soft lg:hidden">{m.narrow}</p>

      <div className="hidden gap-4 lg:grid lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)_340px]">
        <aside className="flex max-h-[calc(100dvh-140px)] min-h-[560px] flex-col overflow-hidden rounded-xl border border-white/8 bg-basalt-800/70 lg:sticky lg:top-20">
          <nav className="flex flex-wrap gap-1 border-b border-white/6 p-2" aria-label={m.title}>
            {TABS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`rounded-md px-2.5 py-1.5 text-[12.5px] transition-colors cursor-pointer ${
                  tab === key ? "bg-rune/15 text-rune" : "text-ash hover:bg-white/5 hover:text-bone"
                }`}
              >
                {m.tabs[key]}
                {key === "theme" && problems.length ? <span className="ml-1.5 rounded-full bg-ember px-1.5 text-[10.5px] text-basalt-950">{problems.length}</span> : null}
              </button>
            ))}
          </nav>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {tab === "elements" ? <ElementsPanel draft={draft} m={m} picked={picked} onPick={pick} /> : null}
            {tab === "tokens" ? <TokensPanel draft={draft} m={m} mutate={mutate} /> : null}
            {tab === "files" ? <FilesPanel draft={draft} m={m} onAdd={addFiles} onRemove={removeFile} notice={fileNotice} /> : null}
            {tab === "events" ? <EventsPanel draft={draft} m={m} mutate={mutate} onTest={testRule} /> : null}
            {tab === "icons" ? <IconsPanel draft={draft} m={m} mutate={mutate} /> : null}
            {tab === "texts" ? <TextsPanel draft={draft} m={m} mutate={mutate} lang={lang} /> : null}
            {tab === "css" ? <CssPanel draft={draft} m={m} mutate={mutate} /> : null}
            {tab === "theme" ? <ThemePanel draft={draft} m={m} mutate={mutate} problems={problems} /> : null}
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1 rounded-lg border border-white/8 bg-basalt-800/70 p-1">
              {VIEWS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setView(key)}
                  className={`rounded-md px-2.5 py-1 text-[12.5px] transition-colors cursor-pointer ${
                    view === key ? "bg-basalt-600 text-bone" : "text-ash hover:text-bone"
                  }`}
                >
                  {m.views[key]}
                </button>
              ))}
            </div>
            <div className="ml-auto flex gap-1 rounded-lg border border-white/8 bg-basalt-800/70 p-1">
              {(
                [
                  [true, m.actions.pick, <FaArrowPointer key="i" />],
                  [false, m.actions.interact, <FaHandPointer key="i" />],
                ] as const
              ).map(([mode, label, icon]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={picking === mode}
                  onClick={() => setPicking(mode)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12.5px] transition-colors cursor-pointer ${
                    picking === mode ? "bg-rune text-on-rune" : "text-ash hover:text-bone"
                  }`}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>
          </div>
          <LauncherMock
            view={view}
            texts={{ ...m.mock, ...textOverrides(draft, lang) }}
            css={css}
            tokens={tokens}
            picked={picking ? picked : null}
            picking={picking}
            onPick={pick}
            onElementEvent={(event, name) => runner.current.emit(event, name)}
            onNavigate={setView}
            onRoot={onRoot}
          />
          <p className="text-[12.5px] text-ash">{picking ? m.actions.pickHint : m.actions.interactHint}</p>
          <div className="rounded-xl border border-white/8 bg-basalt-800/70 xl:hidden">
            <Inspector name={picked} draft={draft} m={m} layer={layer} onLayer={setLayer} onStyle={onStyle} />
          </div>
        </div>

        <aside className="hidden max-h-[calc(100dvh-140px)] overflow-y-auto rounded-xl border border-white/8 bg-basalt-800/70 xl:sticky xl:top-20 xl:block">
          <Inspector name={picked} draft={draft} m={m} layer={layer} onLayer={setLayer} onStyle={onStyle} />
        </aside>
      </div>
    </section>
  );
}

/** Texts of the preview the theme replaces: the play button and the menus. */
function textOverrides(draft: ThemeDraft, lang: "en" | "es"): Record<string, string> {
  const texts = draft.texts[lang];
  const result: Record<string, string> = {};
  const map: Record<string, string> = {
    "common.play": "play",
    "launcher.sidebar.home": "home",
    "launcher.sidebar.games": "games",
    "launcher.sidebar.addons": "addons",
    "launcher.sidebar.settings": "settings",
    "launcher.sidebar.ready": "ready",
    "launcher.settings.tabs.general": "general",
    "launcher.settings.tabs.appearance": "appearance",
    "launcher.settings.tabs.accounts": "accounts",
    "launcher.settings.tabs.notifications": "notifications",
  };
  for (const [key, field] of Object.entries(map)) if (texts[key]) result[field] = texts[key];
  return result;
}
