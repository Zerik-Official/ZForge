import { useState, type FormEvent } from "react";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/ui/Modal";
import { useSession } from "@/hooks/useSession";
import { t } from "@/locales/i18n";
import { sessionApi } from "@/services/api";
import type { AuthChallenge } from "@/types/domains/session";

/** Digits an authenticator code may have, as the SDK accepts them. */
const TOKEN_DIGITS = { min: 4, max: 16 };
/** Digits a PIN may have when the server does not say. */
const PIN_DIGITS = { min: 4, max: 10 };

function digitRange(challenge: AuthChallenge): { min: number; max: number } {
  if (challenge.kind !== "pin") return TOKEN_DIGITS;
  return {
    min: challenge.min_digits ?? PIN_DIGITS.min,
    max: challenge.max_digits ?? PIN_DIGITS.max,
  };
}

/**
 * Asks for the code the login server requests while the game logs in.
 *
 * It is shown while the code dialog of the game is open and closes by itself
 * when the code is sent from here, from the Windows notification or in the game.
 * A security matrix can only be answered in the game, so it is only explained.
 */
export function AuthCodeModal() {
  const session = useSession();
  const challenge = session?.auth_challenge ?? null;
  if (!challenge) return null;
  return <AuthCodeDialog key={`${session?.started_at ?? 0}-${challenge.kind}`} challenge={challenge} />;
}

/**
 * Properties for the {@link AuthCodeDialog} component.
 */
interface AuthCodeDialogProps {
  /** Code the server asks for. */
  challenge: AuthChallenge;
}

function AuthCodeDialog({ challenge }: AuthCodeDialogProps) {
  const [dismissed, setDismissed] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const range = digitRange(challenge);
  const matrix = challenge.kind === "matrix";
  const close = () => setDismissed(true);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (code.length < range.min || code.length > range.max) {
      setError(t("session.authCode.invalid", range));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await sessionApi.submitAuthCode(code);
    } catch (submitError) {
      console.error("Could not send the login code", submitError);
      setError(t("session.authCode.failed"));
      setBusy(false);
    }
  }

  async function cancel() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await sessionApi.cancelAuth();
    } catch (cancelError) {
      console.error("Could not cancel the login", cancelError);
      setError(t("session.authCode.cancelFailed"));
      setBusy(false);
    }
  }

  return (
    <Modal open={!dismissed} onClose={close} className="w-full max-w-md" closeOnBackdropClick={false}>
      <form onSubmit={(event) => void submit(event)}>
        <ModalHeader
          icon="fa-solid fa-key"
          title={t("session.authCode.title")}
          subtitle={t("session.authCode.subtitle")}
          onClose={close}
        />
        <ModalBody className="flex flex-col gap-3">
          <p className="text-[13px] leading-relaxed text-(--text-soft)">{t(`session.authCode.${challenge.kind}`)}</p>
          {matrix ? null : (
            <>
              <input
                data-zf="input" className="field-input text-center font-mono text-[18px] tracking-[0.35em] tabular-nums placeholder:font-sans placeholder:text-[13px] placeholder:tracking-normal"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, range.max))}
                placeholder={t("session.authCode.placeholder")}
                aria-label={t("session.authCode.placeholder")}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={range.max}
                disabled={busy}
                autoFocus
              />
              <p className="text-[12px] text-(--muted)">{t("session.authCode.digits", range)}</p>
            </>
          )}
          {error ? (
            <p role="alert" className="text-[12.5px] text-(--danger)">
              {error}
            </p>
          ) : null}
        </ModalBody>
        <ModalFooter>
          {matrix ? (
            <button type="button" data-zf="button.secondary" className="ghost-btn rounded-[7px] px-4 py-2 text-[13px] cursor-pointer" onClick={close}>
              {t("session.authCode.close")}
            </button>
          ) : (
            <>
              <button
                type="button"
                data-zf="button.secondary" className="ghost-btn mr-auto rounded-[7px] px-4 py-2 text-[13px] cursor-pointer"
                onClick={() => void cancel()}
                disabled={busy}
              >
                {t("session.authCode.cancel")}
              </button>
              <button
                type="submit"
                data-zf="button.primary" className="play-btn rounded-[7px] px-4 py-2 text-[13px] font-semibold cursor-pointer"
                disabled={busy || code.length === 0}
              >
                {busy ? t("session.authCode.sending") : t("session.authCode.send")}
              </button>
            </>
          )}
        </ModalFooter>
      </form>
    </Modal>
  );
}
