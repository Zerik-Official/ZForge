/**
 * Sample game events shown as Windows notifications on the site, with the same layout,
 * buttons and texts the launcher sends to Windows.
 */

import type { useLang } from "./i18n";

const PORTRAITS = import.meta.glob("../assets/portraits/*.webp", { eager: true, query: "?url", import: "default" }) as Record<
  string,
  string
>;

/** Texts of the site in the current language. */
type Messages = ReturnType<typeof useLang>["m"];

/** Kinds of sample notification. */
export type SampleId = "whisper" | "invite" | "proposal" | "summon" | "friend" | "battleground" | "readyCheck" | "authCode";

/** Buttons a notification can carry, by their key in the texts. */
export type ToastButton = keyof Messages["notifications"]["buttons"];

/** How a sample notification is built. */
export interface SampleSpec {
  /** Kind of event. */
  id: SampleId;
  /** Race and gender portrait, as `<race>-<gender>`; events without a player show none. */
  portrait?: string;
  /** Name of the player, used in the answer of a whisper. */
  name?: string;
  /** Text box of the notification: the reply of whispers or the login code. */
  input?: "reply" | "code";
  /** Buttons in the order Windows shows them. */
  buttons: ToastButton[];
}

/** The sample events, in the order they are offered. */
export const SAMPLES: SampleSpec[] = [
  { id: "whisper", portrait: "4-1", name: "Kaelyra", input: "reply", buttons: ["reply"] },
  { id: "invite", portrait: "2-0", buttons: ["accept", "decline"] },
  { id: "proposal", buttons: ["enter", "leaveQueue"] },
  { id: "summon", portrait: "10-1", buttons: ["accept", "decline"] },
  { id: "friend", portrait: "4-1", buttons: [] },
  { id: "battleground", buttons: ["enter", "leaveQueue"] },
  { id: "readyCheck", portrait: "2-0", buttons: ["ready", "notReady"] },
  { id: "authCode", input: "code", buttons: ["send"] },
];

/**
 * Address of a race and gender portrait bundled with the site.
 *
 * @param key - Portrait as `<race>-<gender>`, such as `4-1`.
 * @returns The address, or `undefined` when it is not bundled.
 */
export function portrait(key: string | undefined): string | undefined {
  return key ? PORTRAITS[`../assets/portraits/${key}.webp`] : undefined;
}
