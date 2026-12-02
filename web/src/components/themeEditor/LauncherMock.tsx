import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { FaGamepad, FaGear, FaHouse, FaMinus, FaPlay, FaPuzzlePiece, FaSliders, FaXmark } from "react-icons/fa6";
import { Sigil } from "@/components/Sigil";
import portrait from "@/assets/portraits/4-1.webp";
import logo from "../../../../app/public/assets/games/logos/wotlk/wow_wotlk.webp";
import iconWotlk from "../../../../app/public/assets/games/icos/wotlk/png/wtlk_hd.png";
import iconTbc from "../../../../app/public/assets/games/icos/burning/png/wow_bc.png";
import boxWotlk from "../../../../app/public/assets/games/boxes/wow_wotlk_box.png";
import boxTbc from "../../../../app/public/assets/games/boxes/wow_tbc_box.png";
import boxClassic from "../../../../app/public/assets/games/boxes/wow_box_classic.png";
import { MOCK_CSS } from "./mockStyles";

/** Screens of the launcher the preview can show. */
export type MockView = "home" | "games" | "addons" | "settings" | "modal" | "splash";

/** Width and height of the launcher window. */
const MOCK_WIDTH = 1208;
const MOCK_HEIGHT = 722;

/** Texts of the mock launcher in the language of the site. */
export interface MockTexts {
  home: string;
  games: string;
  addons: string;
  settings: string;
  general: string;
  appearance: string;
  accounts: string;
  notifications: string;
  ready: string;
  play: string;
  character: string;
  realm: string;
  error: string;
  tooltip: string;
  gamesLead: string;
  addonsLead: string;
  search: string;
  install: string;
  openFolder: string;
  addonRows: [string, string][];
  settingsLead: string;
  groupTitle: string;
  settingRows: [string, string][];
  modalTitle: string;
  modalField: string;
  cancel: string;
  save: string;
  delete: string;
  splash: string;
}

/** Properties of {@link LauncherMock}. */
interface LauncherMockProps {
  view: MockView;
  texts: MockTexts;
  /** CSS of the theme: element styles and `theme.css`. */
  css: string;
  /** Color and size tokens of the theme, without the leading `--`. */
  tokens: Record<string, string>;
  /** Element name shown as picked. */
  picked: string | null;
  /** When set, clicks pick elements instead of using them. */
  picking: boolean;
  onPick: (name: string) => void;
  /** A named element was clicked, hovered or focused while not picking. */
  onElementEvent: (event: "click" | "hover" | "focus", name: string) => void;
  /** The sidebar was used to open another view while not picking. */
  onNavigate: (view: MockView) => void;
  /** The shadow root the preview renders in, for the hooks. */
  onRoot: (root: ShadowRoot | null) => void;
}

function namesFrom(target: EventTarget | null, until?: EventTarget | null): string[] {
  const names: string[] = [];
  let element = target instanceof Element ? target.closest("[data-zf]") : null;
  while (element) {
    const name = element.getAttribute("data-zf");
    if (name && !(until instanceof Node && element.contains(until))) names.push(name);
    element = element.parentElement?.closest("[data-zf]") ?? null;
  }
  return names;
}

/**
 * A simplified launcher window with the same named elements as the real one, drawn in a
 * shadow root with the CSS of the theme. It scales down to the width it is given.
 */
export function LauncherMock({ view, texts, css, tokens, picked, picking, onPick, onElementEvent, onNavigate, onRoot }: LauncherMockProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    setRoot(shadow);
    onRoot(shadow);
    return () => onRoot(null);
  }, [onRoot]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / MOCK_WIDTH)));
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    for (const name of [...host.style]) if (name.startsWith("--")) host.style.removeProperty(name);
    for (const [name, value] of Object.entries(tokens)) host.style.setProperty(`--${name}`, value);
  }, [tokens]);

  useEffect(() => {
    if (!root) return;
    for (const element of root.querySelectorAll("[data-zf-picked]")) element.removeAttribute("data-zf-picked");
    if (picked) for (const element of root.querySelectorAll(`[data-zf="${picked}"]`)) element.setAttribute("data-zf-picked", "");
  });

  function handleClick(event: React.MouseEvent) {
    const [name] = namesFrom(event.target);
    if (picking) {
      event.preventDefault();
      event.stopPropagation();
      if (name) onPick(name);
      return;
    }
    for (const each of namesFrom(event.target)) onElementEvent("click", each);
  }

  function handleOver(event: React.MouseEvent) {
    if (picking) {
      for (const element of root?.querySelectorAll("[data-zf-hovered]") ?? []) element.removeAttribute("data-zf-hovered");
      const element = event.target instanceof Element ? event.target.closest("[data-zf]") : null;
      element?.setAttribute("data-zf-hovered", "");
      return;
    }
    for (const name of namesFrom(event.target, event.relatedTarget)) onElementEvent("hover", name);
  }

  function handleLeave() {
    for (const element of root?.querySelectorAll("[data-zf-hovered]") ?? []) element.removeAttribute("data-zf-hovered");
  }

  function handleFocus(event: React.FocusEvent) {
    if (!picking) for (const name of namesFrom(event.target, event.relatedTarget)) onElementEvent("focus", name);
  }

  function navigate(target: MockView) {
    if (!picking) onNavigate(target);
  }

  const settingsOpen = view === "settings";
  const page = view === "modal" || view === "splash" ? "home" : view;

  const content: ReactNode = (
    <>
      <style>{`@layer launcher {${MOCK_CSS}}`}</style>
      <style>{css}</style>
      <div
        data-zf="window"
        className="window"
        onClickCapture={handleClick}
        onMouseOver={handleOver}
        onMouseLeave={handleLeave}
        onFocus={handleFocus}
      >
        <aside data-zf="sidebar" className="sidebar">
          <div data-zf="sidebar.brand" className="brand">
            <Sigil />
            <span>ZForge</span>
          </div>
          <nav className="nav">
            {(
              [
                ["home", texts.home, <FaHouse key="i" />],
                ["games", texts.games, <FaGamepad key="i" />],
                ["addons", texts.addons, <FaPuzzlePiece key="i" />],
              ] as const
            ).map(([key, label, icon]) => (
              <button key={key} type="button" data-zf="sidebar.item" className="item" data-selected={page === key} onClick={() => navigate(key)}>
                {icon}
                {label}
              </button>
            ))}
            <hr />
            <button type="button" data-zf="sidebar.item" className="item" data-selected={settingsOpen} onClick={() => navigate("settings")}>
              <FaSliders />
              {texts.settings}
            </button>
            {settingsOpen
              ? [texts.general, texts.appearance, texts.accounts, texts.notifications].map((label, index) => (
                  <button key={label} type="button" data-zf="sidebar.subitem" className="subitem" data-selected={index === 1}>
                    {label}
                  </button>
                ))
              : null}
          </nav>
          <div data-zf="sidebar.game" className="game">
            <img src={iconWotlk} alt="" />
            <div>
              <strong>Wrath of the Lich King</strong>
              <small>{texts.ready}</small>
            </div>
          </div>
        </aside>

        <div className="content">
          <div data-zf="windowbar" className="windowbar">
            <button type="button" data-zf="windowbar.button" aria-label="minimize">
              <FaMinus />
            </button>
            <button type="button" data-zf="windowbar.close" aria-label="close">
              <FaXmark />
            </button>
          </div>
          <main data-zf="main" className="main">
            {page === "home" ? (
              <div data-zf="home" className="home">
                <div data-zf="home.video" className="home-art" />
                <div data-zf="home.background" className="home-background" />
                <div data-zf="home.shade" className="home-shade" />
                <img data-zf="home.logo" className="home-logo" src={logo} alt="" />
                <div data-zf="home.message" className="home-message">
                  {texts.error}
                </div>
                <div data-zf="tooltip" className="tooltip" style={{ left: 556, bottom: 92 }}>
                  {texts.tooltip}
                </div>
                <div data-zf="home.bar" className="home-bar">
                  <button type="button" data-zf="home.account" className="account">
                    <img src={portrait} alt="" />
                    <span>
                      <strong>{texts.character}</strong>
                      <small>{texts.realm}</small>
                    </span>
                  </button>
                  <button type="button" data-zf="home.play" className="play">
                    <FaPlay />
                    {texts.play}
                  </button>
                  <button type="button" data-zf="home.options" className="options" aria-label="options">
                    <FaGear />
                  </button>
                  <div data-zf="home.dock" className="dock">
                    {[iconWotlk, iconTbc].map((icon, index) => (
                      <div key={icon} data-zf="home.dock.item" className="dock-item" data-selected={index === 0}>
                        <img src={icon} alt="" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {page === "games" ? (
              <div data-zf="games.page" className="page">
                <h1>{texts.games}</h1>
                <p>{texts.gamesLead}</p>
                <div className="cards">
                  {(
                    [
                      [boxWotlk, "Wrath of the Lich King"],
                      [boxTbc, "The Burning Crusade"],
                      [boxClassic, "Classic"],
                    ] as const
                  ).map(([box, name]) => (
                    <div key={name} data-zf="games.card" className="card">
                      <img src={box} alt="" />
                      <strong>{name}</strong>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {page === "addons" ? (
              <div data-zf="addons.page" className="page">
                <h1>{texts.addons}</h1>
                <p>{texts.addonsLead}</p>
                <div className="addons-head">
                  <input data-zf="input" className="field field-short" placeholder={texts.search} readOnly />
                  <span style={{ flex: 1 }} />
                  <button type="button" data-zf="button.secondary" className="btn-secondary">
                    {texts.openFolder}
                  </button>
                  <button type="button" data-zf="button.primary" className="btn-primary">
                    {texts.install}
                  </button>
                </div>
                <div className="list">
                  {texts.addonRows.map(([name, detail]) => (
                    <div key={name} data-zf="addons.row" className="row">
                      <span className="check" />
                      <div>
                        <strong>{name}</strong>
                        <small>{detail}</small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {page === "settings" ? (
              <div data-zf="settings.page" className="settings">
                <div className="settings-head">
                  <div>
                    <h1 data-zf="settings.title" style={{ fontSize: 26, fontWeight: 650 }}>
                      {texts.appearance}
                    </h1>
                    <p>{texts.settingsLead}</p>
                  </div>
                  <button type="button" data-zf="button.secondary" className="btn-secondary">
                    {texts.openFolder}
                  </button>
                  <button type="button" data-zf="button.primary" className="btn-primary">
                    {texts.install}
                  </button>
                </div>
                <section>
                  <h2>{texts.groupTitle}</h2>
                  <div data-zf="settings.group" className="group">
                    {texts.settingRows.map(([label, description], index) => (
                      <div key={label} data-zf="settings.row" className="group-row">
                        <div>
                          <strong>{label}</strong>
                          <small>{description}</small>
                        </div>
                        {index === 0 ? <span className="toggle" /> : null}
                        {index === 1 ? <input data-zf="input" className="field field-short" defaultValue="ZForge" /> : null}
                        {index === 2 ? (
                          <button type="button" data-zf="button.danger" className="btn-danger">
                            {texts.delete}
                          </button>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            ) : null}
          </main>

          {view === "modal" ? (
            <div data-zf="modal.overlay" className="overlay">
              <div data-zf="modal" className="modal">
                <div data-zf="modal.header" className="modal-header">
                  <h3>{texts.modalTitle}</h3>
                  <button type="button" aria-label="close">
                    <FaXmark />
                  </button>
                </div>
                <div data-zf="modal.body" className="modal-body">
                  <div>
                    <label>{texts.modalField}</label>
                    <input data-zf="input" className="field" defaultValue="Kaelyra" />
                  </div>
                </div>
                <div data-zf="modal.footer" className="modal-footer">
                  <button type="button" data-zf="button.secondary" className="btn-secondary">
                    {texts.cancel}
                  </button>
                  <button type="button" data-zf="button.primary" className="btn-primary">
                    {texts.save}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {view === "splash" ? (
          <div data-zf="splash" className="splash">
            <Sigil />
            <div className="splash-track">
              <div data-zf="splash.progress" className="splash-progress" />
            </div>
            <p data-zf="splash.message" className="splash-message">
              {texts.splash}
            </p>
          </div>
        ) : null}
      </div>
    </>
  );

  return (
    <div ref={frameRef} className="w-full">
      <div style={{ height: MOCK_HEIGHT * scale }} className="relative w-full overflow-hidden rounded-lg border border-white/8 shadow-2xl shadow-black/50">
        <div ref={hostRef} style={{ width: MOCK_WIDTH, height: MOCK_HEIGHT, transform: `scale(${scale})`, transformOrigin: "top left" }} />
        {root ? createPortal(content, root as unknown as Element) : null}
      </div>
    </div>
  );
}
