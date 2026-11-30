import { useId, useState, type FormEvent } from "react";
import { FaEllipsis, FaXmark } from "react-icons/fa6";
import { fill, useLang } from "@/lib/i18n";
import { portrait, type SampleSpec } from "@/lib/notifications";
import { Sigil } from "./Sigil";

/** Props of {@link WindowsToast}. */
interface WindowsToastProps {
  /** The sample event to show. */
  sample: SampleSpec;
  /** Extra classes of the notification card, such as an entrance animation. */
  className?: string;
}

/**
 * A Windows 11 notification as ZForge sends it: the app header, the round portrait of the
 * player, the title and body, the reply box of whispers or the code box of a login, and the
 * action buttons. Answering it
 * shows what the launcher would send to the game.
 *
 * @param props - The sample event and extra classes of the card.
 */
export function WindowsToast({ sample, className = "" }: WindowsToastProps) {
  const { m } = useLang();
  const [answer, setAnswer] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const inputId = useId();
  const texts = m.notifications.samples[sample.id];
  const image = portrait(sample.portrait);

  const code = sample.input === "code";
  const placeholder = code ? m.notifications.codePlaceholder : m.notifications.replyPlaceholder;

  /**
   * Sends the text box, as the Reply button of a whisper or the Send button of a login code do.
   *
   * @param event - Submission of the text box form.
   */
  function handleReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = reply.trim();
    if (!text) return;
    setAnswer(code ? m.notifications.codeSent : fill(m.notifications.replied, { name: sample.name ?? "", text }));
  }

  return (
    <div className="flex w-full max-w-[364px] flex-col items-stretch gap-2">
      <article
        aria-label={texts.title}
        className={`w-full overflow-hidden rounded-[8px] border border-white/[0.09] bg-[#2b2b2b]/95 text-[13px] text-white shadow-[0_16px_48px_-8px_rgb(0_0_0/0.7)] backdrop-blur-xl [font-family:'Segoe_UI_Variable_Text','Segoe_UI',system-ui,sans-serif] ${className}`}
      >
        <header className="flex items-center gap-2 px-3 pt-2.5 text-[12px] text-white/80">
          <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-basalt-850">
            <Sigil className="h-3 w-3 text-rune" />
          </span>
          <span>ZForge</span>
          <span className="ml-auto flex items-center gap-3 text-white/60" aria-hidden="true">
            <FaEllipsis className="h-3.5 w-3.5" />
            <FaXmark className="h-3.5 w-3.5" />
          </span>
        </header>

        <div className="flex gap-3 px-4 pt-3 pb-4">
          {image ? <img src={image} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" /> : null}
          <div className="flex min-w-0 flex-col gap-0.5">
            <h3 className="text-[14px] leading-snug font-semibold">{texts.title}</h3>
            <p className="leading-snug text-white/80">{texts.body}</p>
          </div>
        </div>

        {answer === null && sample.input ? (
          <form onSubmit={handleReply} className="flex flex-col gap-2 px-4 pb-4">
            <label htmlFor={inputId} className="sr-only">
              {placeholder}
            </label>
            <input
              id={inputId}
              value={reply}
              onChange={(event) => setReply(code ? event.target.value.replace(/\D/g, "").slice(0, 16) : event.target.value)}
              placeholder={placeholder}
              inputMode={code ? "numeric" : undefined}
              autoComplete={code ? "one-time-code" : "off"}
              className="rounded-[4px] border border-white/10 border-b-white/40 bg-[#1f1f1f] px-3 py-1.5 text-white placeholder:text-white/50 focus:border-b-rune focus:outline-none"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-[4px] bg-white/[0.08] px-3 py-1.5 transition-colors hover:bg-white/[0.13]"
            >
              {code ? m.notifications.buttons.send : m.notifications.buttons.reply}
            </button>
          </form>
        ) : null}

        {answer === null && !sample.input && sample.buttons.length > 0 ? (
          <div className="grid gap-2 px-4 pb-4" style={{ gridTemplateColumns: `repeat(${sample.buttons.length}, minmax(0, 1fr))` }}>
            {sample.buttons.map((button) => (
              <button
                key={button}
                type="button"
                onClick={() => setAnswer(fill(m.notifications.sent, { answer: m.notifications.buttons[button] }))}
                className="cursor-pointer rounded-[4px] bg-white/[0.08] px-3 py-1.5 transition-colors hover:bg-white/[0.13]"
              >
                {m.notifications.buttons[button]}
              </button>
            ))}
          </div>
        ) : null}

        {answer !== null ? (
          <p className="border-t border-white/[0.07] px-4 py-3 text-rune-bright" role="status">
            {answer}
          </p>
        ) : null}
      </article>

      {answer !== null ? (
        <button
          type="button"
          onClick={() => {
            setAnswer(null);
            setReply("");
          }}
          className="cursor-pointer self-end rounded-md px-2 py-1 text-xs text-ash transition-colors hover:text-bone"
        >
          {m.notifications.again}
        </button>
      ) : null}
    </div>
  );
}
