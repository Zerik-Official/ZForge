import { call } from "../bridge";
import type { Locale } from "@/locales/i18n";
import type { BootReport } from "@/types/domains/boot";

export class BootApi {
  /** Run the startup sequence; repeated calls return the first run's report. */
  runBoot(): Promise<BootReport> {
    return call("run_boot");
  }

  /** Install the update found on boot; the launcher restarts when it finishes. */
  installUpdate(): Promise<void> {
    return call("install_update");
  }

  /** Notes of a launcher version in a language, or `null` when the repository has none. */
  getUpdateNotes(version: string, language: Locale): Promise<string | null> {
    return call("get_update_notes", { version, language });
  }
}

export const bootApi = new BootApi();
