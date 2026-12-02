import { PageState } from "@/components/layout/PageState";
import { SettingsGroup, SettingsPage, SettingsRow } from "@/components/layout/SettingsPage";
import { Select, type SelectOption } from "@/components/ui/Select";
import { Slider } from "@/components/ui/Slider";
import { useCallback, useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { t, useLocale } from "@/locales/i18n";
import { api, errorCode, isApiError, themesApi } from "@/services/api";
import { useThemeStore } from "@/store/themeStore";
import type { BootQualitySetting, BootStyle } from "@/types/domains/settings";
import { BUILT_IN_THEME, type ThemeError, type ThemeSummary } from "@/types/domains/theme";
import { toDisplaySrc } from "@/utils/asset";
import { setThemeVolume } from "@/utils/themeHooks";
import { ThemeDetailsModal } from "../components/ThemeDetailsModal";

/** Translated explanation of a theme problem. */
function problemText(error: ThemeError): string {
  return t(`launcher.settings.appearance.problems.${error.problem}`, { detail: error.detail });
}

/** Message of a failed theme command, with the theme problem when there is one. */
function commandError(error: unknown): string {
  if (isApiError(error) && error.code === "theme_invalid" && error.details) {
    return problemText(error.details as ThemeError);
  }
  return t(`common.errors.codes.${errorCode(error)}`);
}

/**
 * Appearance tab: pick the active theme, import theme zips and manage the
 * themes folder.
 */
export function AppearanceTab() {
  useLocale();
  const loadTheme = useThemeStore((state) => state.load);
  const [themes, setThemes] = useState<ThemeSummary[] | null>(null);
  const [activeId, setActiveId] = useState<string>(BUILT_IN_THEME);
  const [bootQuality, setBootQuality] = useState<BootQualitySetting>("medium");
  const [bootStyle, setBootStyle] = useState<BootStyle>("standard");
  const [themeVolume, setThemeVolumeState] = useState(60);
  const volumeTimer = useRef<number | undefined>(undefined);
  const [deleting, setDeleting] = useState<ThemeSummary | null>(null);
  const [viewing, setViewing] = useState<ThemeSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [list, config] = await Promise.all([themesApi.listThemes(), api.getAppConfig()]);
      setThemes(list);
      setActiveId(config.theme || BUILT_IN_THEME);
    } catch (e) {
      setError(t(`common.errors.codes.${errorCode(e)}`));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([themesApi.listThemes(), api.getAppConfig()])
      .then(([list, config]) => {
        if (cancelled) return;
        setThemes(list);
        setActiveId(config.theme || BUILT_IN_THEME);
        setBootQuality(config.boot_quality === "off" ? "medium" : (config.boot_quality ?? "medium"));
        setBootStyle(config.boot_quality === "off" ? "standard" : (config.boot_style ?? "standard"));
        setThemeVolumeState(config.theme_volume ?? 60);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(t(`common.errors.codes.${errorCode(e)}`));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function activate(id: string) {
    if (busy || id === activeId) return;
    setBusy(true);
    try {
      await api.saveAppConfig({ theme: id });
      setActiveId(id);
      await loadTheme();
      setError(null);
    } catch (e) {
      setError(t(`common.errors.codes.${errorCode(e)}`));
    } finally {
      setBusy(false);
    }
  }

  async function handleImport() {
    setBusy(true);
    try {
      const imported = await themesApi.importTheme();
      await refresh();
      if (imported && imported.id === activeId) await loadTheme();
      setError(null);
    } catch (e) {
      setError(commandError(e));
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    const theme = deleting;
    setDeleting(null);
    if (!theme) return;
    try {
      if (theme.id === activeId) {
        await api.saveAppConfig({ theme: BUILT_IN_THEME });
        await loadTheme();
      }
      await themesApi.deleteTheme(theme.id);
      await refresh();
      setError(null);
    } catch (e) {
      setError(t(`common.errors.codes.${errorCode(e)}`));
    }
  }

  async function openFolder() {
    try {
      await themesApi.openThemesFolder();
    } catch (e) {
      setError(t(`common.errors.codes.${errorCode(e)}`));
    }
  }

  if (!themes) {
    return <PageState error={error} />;
  }

  const bootStyleOptions: SelectOption[] = (["standard", "monolith"] as BootStyle[]).map((value) => ({
    value,
    label: t(`launcher.settings.appearance.boot.styles.${value}`),
  }));

  async function saveBootStyle(value: BootStyle) {
    const previous = bootStyle;
    setBootStyle(value);
    try {
      const saved = await api.saveAppConfig(
        value === "monolith" && bootQuality === "off" ? { boot_style: value, boot_quality: "medium" } : { boot_style: value },
      );
      setBootStyle(saved.boot_style);
      setBootQuality(saved.boot_quality);
      setError(null);
    } catch (e) {
      setBootStyle(previous);
      setError(t(`common.errors.codes.${errorCode(e)}`));
    }
  }

  const bootQualityOptions: SelectOption[] = (["high", "medium", "low"] as BootQualitySetting[]).map((value) => ({
    value,
    label: t(`launcher.settings.appearance.boot.levels.${value}`),
  }));

  /** Apply the volume while dragging and save it once the slider stops. */
  function changeThemeVolume(value: number) {
    setThemeVolumeState(value);
    setThemeVolume(value);
    window.clearTimeout(volumeTimer.current);
    volumeTimer.current = window.setTimeout(() => {
      api
        .saveAppConfig({ theme_volume: value })
        .then(() => setError(null))
        .catch((e: unknown) => setError(t(`common.errors.codes.${errorCode(e)}`)));
    }, 400);
  }

  async function saveBootQuality(value: BootQualitySetting) {
    const previous = bootQuality;
    setBootQuality(value);
    try {
      const saved = await api.saveAppConfig({ boot_quality: value });
      setBootQuality(saved.boot_quality);
      setError(null);
    } catch (e) {
      setBootQuality(previous);
      setError(t(`common.errors.codes.${errorCode(e)}`));
    }
  }

  const builtIn: ThemeSummary = {
    id: BUILT_IN_THEME,
    name: t("launcher.settings.appearance.builtIn.name"),
    author: "ZForge",
    version: "",
    description: t("launcher.settings.appearance.builtIn.description"),
    icon: null,
    previews: [],
    requires: null,
    compatible: true,
    error: null,
  };

  return (
    <SettingsPage
      title={t("launcher.settings.appearance.title")}
      description={t("launcher.settings.appearance.description")}
      actions={
        <>
          <button
            data-zf="button.secondary" className="ghost-btn flex items-center gap-2 rounded-[7px] px-3 py-2 text-[13px] font-medium cursor-pointer"
            onClick={() => void openFolder()}
          >
            <i className="fa-solid fa-folder-open text-[12px]" />
            {t("launcher.settings.appearance.openFolder")}
          </button>
          <button
            data-zf="button.primary" className="play-btn flex items-center gap-2 rounded-[7px] px-4 py-2 text-[13px] font-semibold disabled:opacity-50 cursor-pointer"
            onClick={() => void handleImport()}
            disabled={busy}
          >
            <i className="fa-solid fa-file-zipper text-[11px]" />
            {t("launcher.settings.appearance.import")}
          </button>
        </>
      }
    >
      <SettingsGroup>
        {[builtIn, ...themes].map((theme) => {
          const active = theme.id === activeId;
          const valid = theme.error === null;
          const usable = valid && theme.compatible;
          const detail = theme.description.trim() || theme.author.trim();
          return (
            <div key={theme.id} className={`relative flex items-center gap-3.5 px-4.5 py-3.25 ${active ? "bg-(--primary-soft)" : ""}`}>
              {active ? <span className="absolute inset-y-0 left-0 w-0.5 bg-(--primary)" /> : null}
              {theme.icon ? (
                <img src={toDisplaySrc(theme.icon)} alt="" className="h-9 w-9 shrink-0 rounded-[7px] object-cover" />
              ) : (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[7px] bg-(--bg-elevated)">
                  <i className={`fa-solid ${theme.id === BUILT_IN_THEME ? "fa-moon" : "fa-palette"} text-[13px] text-(--muted)`} />
                </span>
              )}
              <button
                className={`flex min-w-0 flex-1 flex-col gap-0.75 text-left ${valid && theme.id !== BUILT_IN_THEME ? "cursor-pointer" : "cursor-default"}`}
                onClick={() => {
                  if (valid && theme.id !== BUILT_IN_THEME) setViewing(theme);
                }}
              >
                <span className="truncate text-[13.5px] font-[550] text-(--text)">
                  {theme.name}
                  {theme.version ? <span className="ml-2 text-[12px] font-normal text-(--muted-2)">v{theme.version}</span> : null}
                </span>
                {theme.error ? (
                  <span className="text-[12.5px] leading-snug text-(--danger)">{problemText(theme.error)}</span>
                ) : !theme.compatible ? (
                  <span className="truncate text-[12.5px] text-(--danger)">
                    {t("launcher.settings.appearance.requiresLauncher", { requires: theme.requires ?? "" })}
                  </span>
                ) : detail ? (
                  <span className="truncate text-[12.5px] text-(--muted)">{detail}</span>
                ) : null}
              </button>
              {active ? (
                <span className="rounded-md bg-(--primary-dim) px-2 py-0.5 text-[11.5px] font-semibold text-(--primary)">
                  {t("launcher.settings.appearance.active")}
                </span>
              ) : usable ? (
                <button
                  data-zf="button.secondary" className="ghost-btn rounded-[7px] px-3 py-1.5 text-[12.5px] disabled:opacity-50 cursor-pointer"
                  onClick={() => void activate(theme.id)}
                  disabled={busy}
                >
                  {t("launcher.settings.appearance.use")}
                </button>
              ) : null}
              {theme.id === BUILT_IN_THEME ? null : (
                <button
                  className="flex h-8 w-8 items-center justify-center rounded-[7px] text-(--muted) transition-colors hover:bg-(--bg-hover) hover:text-(--danger) cursor-pointer"
                  onClick={() => setDeleting(theme)}
                  aria-label={t("common.delete")}
                >
                  <i className="fa-solid fa-trash text-[11px]" />
                </button>
              )}
            </div>
          );
        })}
      </SettingsGroup>

      <SettingsGroup title={t("launcher.settings.appearance.boot.title")}>
        <SettingsRow
          label={t("launcher.settings.appearance.boot.style")}
          description={t(`launcher.settings.appearance.boot.styleDescriptions.${bootStyle}`)}
          control={
            <div className="w-56">
              <Select value={bootStyle} options={bootStyleOptions} onChange={(value) => void saveBootStyle(value as BootStyle)} />
            </div>
          }
        />
        {bootStyle === "monolith" && activeId === BUILT_IN_THEME ? (
          <SettingsRow
            label={t("launcher.settings.appearance.boot.quality")}
            description={t(`launcher.settings.appearance.boot.descriptions.${bootQuality}`)}
            control={
              <div className="w-56">
                <Select value={bootQuality} options={bootQualityOptions} onChange={(value) => void saveBootQuality(value as BootQualitySetting)} />
              </div>
            }
          />
        ) : null}
      </SettingsGroup>

      <SettingsGroup title={t("launcher.settings.appearance.sounds.title")}>
        <SettingsRow
          label={t("launcher.settings.appearance.sounds.volume")}
          description={t("launcher.settings.appearance.sounds.description")}
          control={
            <div className="flex w-56 items-center gap-3">
              <div className="min-w-0 flex-1">
                <Slider value={themeVolume} onChange={changeThemeVolume} min={0} max={100} step={5} />
              </div>
              <span className="w-10 text-right text-[12.5px] text-(--muted) tabular-nums">
                {themeVolume === 0 ? t("launcher.settings.appearance.sounds.off") : `${themeVolume} %`}
              </span>
            </div>
          }
        />
      </SettingsGroup>

      <p className="max-w-[72ch] text-[12.5px] leading-relaxed text-(--muted)">{t("launcher.settings.appearance.help")}</p>
      {error ? <span className="text-[12.5px] text-(--danger)">{error}</span> : null}

      {viewing ? (
        <ThemeDetailsModal
          theme={viewing}
          active={viewing.id === activeId}
          busy={busy}
          onUse={() => {
            void activate(viewing.id);
            setViewing(null);
          }}
          onClose={() => setViewing(null)}
        />
      ) : null}

      <ConfirmDialog
        open={deleting !== null}
        icon="fa-solid fa-trash"
        destructive
        title={t("launcher.settings.appearance.confirmDelete")}
        description={t("launcher.settings.appearance.confirmDeleteDescription", { name: deleting?.name ?? "" })}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleting(null)}
      />
    </SettingsPage>
  );
}
