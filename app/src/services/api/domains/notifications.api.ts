import { call } from "../bridge";
import type { NotificationStrings } from "@/types/domains/notifications";

export class NotificationsApi {
  /** Send the notification texts in the current language. */
  setNotificationStrings(strings: NotificationStrings): Promise<void> {
    return call("set_notification_strings", { strings });
  }

  /**
   * Send the notification images and sounds of the active theme: images by kind and by
   * portrait, and the kinds whose Windows sound is replaced by a theme sound.
   */
  setNotificationTheme(theme: {
    images: Record<string, string>;
    portraits: Record<string, string>;
    silent: string[];
    silentAll: boolean;
  }): Promise<void> {
    return call("set_notification_theme", { theme });
  }
}

export const notificationsApi = new NotificationsApi();
