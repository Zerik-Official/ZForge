import { useEffect, useState } from "react";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/ui/Modal";
import { t, useLocale } from "@/locales/i18n";
import { bootApi, errorCode } from "@/services/api";
import { onUpdateProgress, subscribe } from "@/services/api/events";
import type { UpdateInfo, UpdateProgress } from "@/types/domains/boot";
import { formatBytes } from "@/utils/formatters";
import { ReleaseNotes } from "./ReleaseNotes";

interface UpdateDialogProps {
  update: UpdateInfo;
  onClose: () => void;
}

/**
 * Tells that a newer launcher version is published, with its notes, and installs it.
 * The notes are read in the language of the launcher, falling back to the notes of
 * the update itself. The launcher restarts by itself once the installer finishes.
 */
export function UpdateDialog({ update, onClose }: UpdateDialogProps) {
  const locale = useLocale();
  const [localized, setLocalized] = useState<{ key: string; notes: string | null } | null>(null);
  const [installing, setInstalling] = useState(false);
  const [progress, setProgress] = useState<UpdateProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => subscribe(onUpdateProgress(setProgress)), []);

  const notesKey = `${update.version}:${locale}`;
  useEffect(() => {
    let cancelled = false;
    bootApi
      .getUpdateNotes(update.version, locale)
      .then((notes) => {
        if (!cancelled) setLocalized({ key: notesKey, notes });
      })
      .catch((notesError: unknown) => {
        console.warn("Could not read the release notes", notesError);
        if (!cancelled) setLocalized({ key: notesKey, notes: null });
      });
    return () => {
      cancelled = true;
    };
  }, [update.version, locale, notesKey]);

  const loadingNotes = localized?.key !== notesKey;
  const notes = (localized?.key === notesKey ? localized.notes : null) ?? (loadingNotes ? null : update.notes?.trim() || null);

  async function install() {
    setInstalling(true);
    setError(null);
    try {
      await bootApi.installUpdate();
    } catch (e) {
      setInstalling(false);
      setError(t(`common.errors.codes.${errorCode(e)}`));
    }
  }

  const percent = progress?.total ? Math.min(100, (progress.downloaded / progress.total) * 100) : null;

  return (
    <Modal open onClose={installing ? () => undefined : onClose} className="w-full max-w-lg max-h-[80vh]">
      <ModalHeader
        icon="fa-solid fa-circle-arrow-up"
        title={t("update.title", { version: update.version })}
        subtitle={t("update.subtitle", { current: update.currentVersion })}
        onClose={installing ? () => undefined : onClose}
      />
      <ModalBody className="gap-3">
        {notes ? (
          <div className="min-h-0 overflow-y-auto pr-1">
            <ReleaseNotes markdown={notes} />
          </div>
        ) : (
          <p className="text-[12.5px] text-(--muted)">{loadingNotes ? t("update.loadingNotes") : t("update.noNotes")}</p>
        )}
        {installing ? (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[12px] text-(--muted)">
              <span>{t("update.downloading")}</span>
              <span className="tabular-nums">
                {progress ? `${formatBytes(progress.downloaded)}${progress.total ? ` / ${formatBytes(progress.total)}` : ""}` : ""}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-(--bg-input)">
              <div
                className="h-full bg-(--primary) transition-[width] duration-200"
                style={{ width: `${percent ?? 0}%` }}
              />
            </div>
          </div>
        ) : null}
        {error ? <span className="text-[12px] text-(--danger)">{error}</span> : null}
      </ModalBody>
      <ModalFooter>
        <button
          data-zf="button.secondary" className="ghost-btn rounded-lg px-4 py-2 text-[13px] disabled:opacity-40 cursor-pointer"
          onClick={onClose}
          disabled={installing}
        >
          {t("update.later")}
        </button>
        <button
          data-zf="button.primary" className="play-btn rounded-lg px-4 py-2 text-[13px] font-semibold disabled:opacity-40 cursor-pointer"
          onClick={() => void install()}
          disabled={installing}
        >
          {installing ? t("update.installing") : t("update.install")}
        </button>
      </ModalFooter>
    </Modal>
  );
}
