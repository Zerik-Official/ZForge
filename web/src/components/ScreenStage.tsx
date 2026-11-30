import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { fill, useLang } from "@/lib/i18n";
import { EXPANSIONS, homeScreen, type Expansion } from "@/lib/screens";
import { useImageViewer } from "@/lib/viewer";

/** Resting tilt of the deck, in degrees. */
const BASE = { x: 16, y: -24, z: 5 };
/** How far the pointer can tilt the deck from its resting angle. */
const POINTER_RANGE = { x: 6, y: 9 };

/**
 * Whether the reader asked the system for less motion.
 *
 * @returns `true` when `prefers-reduced-motion: reduce` matches.
 */
function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The launcher Home of each expansion as a deck of screens seen in perspective. The chosen
 * expansion comes to the front; the deck leans toward the pointer.
 */
export function ScreenStage() {
  const { lang, m } = useLang();
  const [active, setActive] = useState<Expansion>("wotlk");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [settled, setSettled] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const deckId = useId();
  const openImage = useImageViewer();

  useEffect(() => {
    const frame = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  /**
   * Leans the deck toward the mouse, within {@link POINTER_RANGE}.
   *
   * @param event - Pointer movement over the stage.
   */
  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const box = stageRef.current?.getBoundingClientRect();
    if (!box) return;
    const dx = (event.clientX - box.left) / box.width - 0.5;
    const dy = (event.clientY - box.top) / box.height - 0.5;
    setTilt({ x: -dy * POINTER_RANGE.x, y: dx * POINTER_RANGE.y });
  }

  /**
   * Moves the selection between the expansion chips with the arrow, Home and End keys, as a
   * radio group does.
   *
   * @param event - Key pressed on a chip.
   * @param index - Position of that chip.
   */
  function handleChipKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = EXPANSIONS.length - 1;
    const targets: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setActive(EXPANSIONS[target].id);
    chipRefs.current[target]?.focus();
  }

  const activeEntry = EXPANSIONS.find((entry) => entry.id === active);
  const order = [active, ...EXPANSIONS.map((entry) => entry.id).filter((id) => id !== active)];
  const deckStyle: CSSProperties = {
    transform: `rotateX(${BASE.x + tilt.x}deg) rotateY(${BASE.y + tilt.y}deg) rotateZ(${BASE.z}deg)`,
  };

  return (
    <figure className="flex w-full flex-col items-center gap-8" aria-label={m.hero.stage}>
      <div
        ref={stageRef}
        id={deckId}
        className="relative w-full max-w-[1040px] [perspective:2400px] lg:px-10"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      >
        <div
          className="pointer-events-none absolute inset-x-[12%] bottom-[-8%] h-[38%] rounded-[50%] bg-rune/25 blur-[90px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-[8%] top-[6%] h-[30%] w-[26%] rounded-[50%] bg-ember/12 blur-[80px]"
          aria-hidden="true"
        />
        <div
          className="relative aspect-[1208/722] w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] [transform-style:preserve-3d]"
          style={deckStyle}
        >
          {order.map((id, depth) => {
            const back = depth;
            const screenStyle: CSSProperties = settled
              ? {
                  transform: `translate3d(${back * 7}%, ${back * -11}%, ${back * -150}px)`,
                  opacity: 1 - back * 0.16,
                  filter: `brightness(${1 - back * 0.28}) saturate(${1 - back * 0.2})`,
                  zIndex: 10 - back,
                }
              : { transform: `translate3d(0, 0, ${-400 - back * 120}px)`, opacity: 0, zIndex: 10 - back };
            const entry = EXPANSIONS.find((item) => item.id === id);
            return (
              <button
                key={id}
                type="button"
                tabIndex={back === 0 ? 0 : -1}
                onClick={() => (back === 0 ? openImage({ src: homeScreen(lang, id), alt: `ZForge, ${entry?.name}` }) : setActive(id))}
                aria-label={back === 0 ? `${m.viewer.open}: ZForge, ${entry?.name}` : undefined}
                className={`absolute inset-0 overflow-hidden ${back === 0 ? "cursor-zoom-in" : "cursor-pointer"} rounded-[14px] border border-white/12 bg-basalt-900 shadow-[0_40px_90px_-20px_rgb(0_0_0/0.8),0_0_0_1px_rgb(0_0_0/0.4)] transition-[transform,opacity,filter] duration-[900ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] [backface-visibility:hidden]`}
                style={screenStyle}
                aria-hidden={back !== 0}
              >
                <img
                  src={homeScreen(lang, id)}
                  alt={back === 0 ? `ZForge, ${entry?.name}` : ""}
                  className="h-full w-full object-cover"
                  draggable={false}
                />
                <span
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.08),transparent_32%)]"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </div>

      <figcaption className="sr-only" aria-live="polite">
        {fill(m.hero.showing, { expansion: activeEntry?.name ?? "" })}
      </figcaption>

      <div role="radiogroup" aria-label={m.hero.expansions} className="flex flex-wrap justify-center gap-2">
        {EXPANSIONS.map((entry, index) => {
          const selected = entry.id === active;
          return (
            <button
              key={entry.id}
              type="button"
              role="radio"
              ref={(element) => {
                chipRefs.current[index] = element;
              }}
              aria-checked={selected}
              aria-controls={deckId}
              aria-label={`${entry.name}, ${entry.short}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(entry.id)}
              onKeyDown={(event) => handleChipKey(event, index)}
              className={`rounded-full border px-4 py-2 text-sm transition-colors cursor-pointer ${
                selected
                  ? "border-rune/60 bg-rune/12 text-bone"
                  : "border-white/10 text-ash hover:border-white/20 hover:text-bone-soft"
              }`}
            >
              {entry.short}
            </button>
          );
        })}
      </div>
    </figure>
  );
}
