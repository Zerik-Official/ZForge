import { useEffect, useState } from "react";
import { ApacheLicenseSummary } from "@/components/license/ApacheLicenseSummary";
import { Modal, ModalBody, ModalHeader } from "@/components/ui/Modal";
import { t, useLocale } from "@/locales/i18n";
import { errorCode, systemApi } from "@/services/api";

interface LicenseModalProps {
  onClose: () => void;
}

/** The launcher license: what Apache 2.0 allows, limits and requires, and its full text. */
export function LicenseModal({ onClose }: LicenseModalProps) {
  useLocale();
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    systemApi
      .getLauncherLicense()
      .then((license) => {
        if (!cancelled) setText(license);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(t(`common.errors.codes.${errorCode(e)}`));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Modal open onClose={onClose} className="w-full max-w-3xl max-h-[85vh]">
      <ModalHeader
        icon="fa-solid fa-scale-balanced"
        title={t("launcher.settings.general.licenseTitle")}
        subtitle="Apache License 2.0"
        onClose={onClose}
      />
      <ModalBody className="gap-3">
        <p className="text-[12.5px] leading-relaxed text-(--muted)">{t("launcher.settings.general.licenseIntro")}</p>
        {text ? <ApacheLicenseSummary text={text} /> : null}
        {error ? <span className="text-[12px] text-(--danger)">{error}</span> : null}
      </ModalBody>
    </Modal>
  );
}
