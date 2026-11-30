import { useRef, useState, type KeyboardEvent } from "react";
import type { IconType } from "react-icons";
import { FaCircleCheck, FaComment, FaDungeon, FaFlag, FaKey, FaUserCheck, FaUserGroup, FaWandMagicSparkles } from "react-icons/fa6";
import { useLang } from "@/lib/i18n";
import { SAMPLES, type SampleId } from "@/lib/notifications";
import { homeScreen } from "@/lib/screens";
import { Sigil } from "./Sigil";
import { WindowsToast } from "./WindowsToast";

/** Icon of each sample event in the picker. */
const ICONS: Record<SampleId, IconType> = {
  whisper: FaComment,
  invite: FaUserGroup,
  proposal: FaDungeon,
  summon: FaWandMagicSparkles,
  friend: FaUserCheck,
  battleground: FaFlag,
  readyCheck: FaCircleCheck,
  authCode: FaKey,
};

/**
 * Home page section with a Windows desktop where the chosen game event arrives as a
 * notification that can be answered.
 */
export function NotificationDemo() {
  const { lang, m } = useLang();
  const [active, setActive] = useState<SampleId>("whisper");
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sample = SAMPLES.find((entry) => entry.id === active) ?? SAMPLES[0];

  /**
   * Moves the selection between the events with the arrow, Home and End keys, as a radio
   * group does.
   *
   * @param event - Key pressed on an event.
   * @param index - Position of that event.
   */
  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = SAMPLES.length - 1;
    const targets: Record<string, number> = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowRight: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setActive(SAMPLES[target].id);
    optionRefs.current[target]?.focus();
  }

  return (
    <section id="notifications" aria-labelledby="notifications-title" className="scroll-mt-24 border-t border-white/6 px-5 py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div className="flex flex-col gap-6">
          <h2 id="notifications-title" className="font-wide text-3xl font-semibold text-bone sm:text-4xl">
            {m.notifications.title}
          </h2>
          <p className="text-lg text-bone-soft">{m.notifications.lead}</p>
          <div role="radiogroup" aria-label={m.notifications.events} className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
            {SAMPLES.map((entry, index) => {
              const Icon = ICONS[entry.id];
              const selected = entry.id === active;
              return (
                <button
                  key={entry.id}
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(entry.id)}
                  onKeyDown={(event) => handleKey(event, index)}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${
                    selected
                      ? "border-rune/50 bg-rune/10 text-bone"
                      : "border-transparent text-ash hover:bg-white/4 hover:text-bone-soft"
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${selected ? "text-rune" : ""}`} aria-hidden="true" />
                  {m.notifications.samples[entry.id].label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="group"
          aria-label={m.notifications.desktop}
          className="relative flex min-h-[420px] flex-col overflow-hidden rounded-[16px] border border-white/10 shadow-[0_40px_90px_-30px_rgb(0_0_0/0.85)] sm:aspect-[16/10] sm:min-h-0"
        >
          <img
            src={homeScreen(lang, "wotlk")}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full scale-105 object-cover blur-[2px] brightness-[0.45] saturate-[0.8]"
          />
          <div className="relative flex flex-1 items-end justify-end p-3 sm:p-5">
            <WindowsToast key={`${active}-${lang}`} sample={sample} className="toast-in" />
          </div>
          <div
            className="relative flex h-10 shrink-0 items-center justify-center gap-2 border-t border-white/8 bg-[#1c1c1c]/85 backdrop-blur-xl"
            aria-hidden="true"
          >
            <span className="h-5 w-5 rounded-[4px] bg-[linear-gradient(135deg,#4cc2ff,#0078d4)]" />
            <span className="h-5 w-5 rounded-[4px] bg-white/15" />
            <span className="h-5 w-5 rounded-[4px] bg-white/15" />
            <span className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-white/10">
              <Sigil className="h-4 w-4 text-rune" />
            </span>
            <span className="h-5 w-5 rounded-[4px] bg-[#2b2b2b] ring-1 ring-white/15" />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Every sample notification side by side, for the notifications page of the documentation.
 */
export function NotificationGallery() {
  const { lang, m } = useLang();
  return (
    <section aria-labelledby="notification-gallery-title" className="mt-14 flex flex-col gap-4">
      <h2 id="notification-gallery-title" className="font-wide text-[1.45rem] font-semibold text-bone">
        {m.notifications.docsTitle}
      </h2>
      <p className="max-w-[72ch] text-bone-soft">{m.notifications.docsLead}</p>
      <div className="grid justify-items-center gap-5 rounded-[14px] border border-white/8 bg-[radial-gradient(circle_at_80%_0%,rgb(111_207_191/0.08),transparent_60%),#0f1211] p-5 sm:grid-cols-2 sm:p-7">
        {SAMPLES.map((entry) => (
          <WindowsToast key={`${entry.id}-${lang}`} sample={entry} />
        ))}
      </div>
    </section>
  );
}
