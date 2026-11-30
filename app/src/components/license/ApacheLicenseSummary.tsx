import { useState } from "react";
import { t, useLocale } from "@/locales/i18n";

const APACHE_LICENSE_INFO = {
  permissions: ["commercialUse", "modification", "distribution", "patentUse", "privateUse"],
  limitations: ["trademarkUse", "liability", "warranty"],
  conditions: ["licenseAndCopyrightNotice", "stateChanges"],
} as const;

type LicenseColumn = keyof typeof APACHE_LICENSE_INFO;

const LICENSE_COLUMN_META: Record<LicenseColumn, { titleKey: string; icon: string; color: string }> = {
  permissions: { titleKey: "license.permissionsTitle", icon: "fa-solid fa-check", color: "text-(--success)" },
  limitations: { titleKey: "license.limitationsTitle", icon: "fa-solid fa-xmark", color: "text-(--danger)" },
  conditions: { titleKey: "license.conditionsTitle", icon: "fa-solid fa-circle-info", color: "text-(--info)" },
};

interface ApacheLicenseSummaryProps {
  /** Full license text, shown on demand below the summary. */
  text: string;
}

/**
 * What the Apache License 2.0 allows, limits and requires, with the full text below.
 */
export function ApacheLicenseSummary({ text }: ApacheLicenseSummaryProps) {
  useLocale();
  const [showRaw, setShowRaw] = useState(false);

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {(Object.keys(APACHE_LICENSE_INFO) as LicenseColumn[]).map((column) => {
          const meta = LICENSE_COLUMN_META[column];
          return (
            <div key={column} className="flex flex-col gap-2">
              <span className="text-[12px] font-semibold text-(--text-soft)">
                {t(`launcher.settings.richPresence.info.${meta.titleKey}`)}
              </span>
              <ul className="flex flex-col gap-1.5">
                {APACHE_LICENSE_INFO[column].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[11.5px] text-(--text-soft)">
                    <i className={`${meta.icon} mt-0.5 text-[10px] ${meta.color}`} />
                    {t(`launcher.settings.richPresence.info.license.items.${item}`)}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <button
        className="flex items-center gap-1.5 self-start text-[11px] font-medium text-(--muted) hover:text-(--text-soft) cursor-pointer"
        onClick={() => setShowRaw(!showRaw)}
      >
        <i className={`fa-solid fa-chevron-${showRaw ? "up" : "down"} text-[9px]`} />
        {showRaw ? t("launcher.settings.richPresence.info.license.hideRaw") : t("launcher.settings.richPresence.info.license.showRaw")}
      </button>

      {showRaw ? (
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap wrap-break-word rounded-lg bg-(--bg-elevated) p-3 text-[11px] leading-relaxed text-(--text-soft)">
          {text}
        </pre>
      ) : null}
    </>
  );
}
