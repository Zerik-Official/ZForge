import { create } from "zustand";
import { notificationsApi, themesApi } from "@/services/api";
import type { ThemeControls, ThemeManifest } from "@/types/domains/theme";
import { setThemeCharacterIcons } from "@/utils/characters";
import { applyTheme } from "@/utils/theme";
import { setThemeHooks } from "@/utils/themeHooks";

/** Tell the backend which notification images and sounds the theme changes. */
function sendNotificationTheme(theme: ThemeManifest | null) {
  const soundRules = (theme?.events?.on ?? []).filter(
    (rule) => rule.event === "notification" && rule.do.some((action) => action.sound),
  );
  notificationsApi
    .setNotificationTheme({
      images: theme?.icons?.notifications ?? {},
      portraits: theme?.icons?.portraits ?? {},
      silent: soundRules.flatMap((rule) => (rule.value ? [rule.value] : [])),
      silentAll: soundRules.some((rule) => !rule.value),
    })
    .catch((error: unknown) => console.error("Could not send the notification theme", error));
}

/** Apply every part of a theme; `null` restores the built-in look. */
async function activateTheme(theme: ThemeManifest | null) {
  await applyTheme(theme);
  setThemeHooks(theme?.events ?? null);
  setThemeCharacterIcons(theme?.icons ?? null);
  sendNotificationTheme(theme);
}

interface ThemeState {
  /** Active installed theme; `null` for the built-in one. */
  theme: ThemeManifest | null;
  /** Read the active theme from the backend and apply it. */
  load: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: null,
  async load() {
    try {
      const theme = await themesApi.getActiveTheme();
      await activateTheme(theme);
      set({ theme });
    } catch (error) {
      console.error("Could not load the active theme", error);
      await activateTheme(null);
      set({ theme: null });
    }
  },
}));

/** Control images of the active theme, or `null` without a theme. */
export function useThemeControls(): ThemeControls | null {
  return useThemeStore((state) => state.theme?.controls ?? null);
}
