/**
 * Built-in look of the launcher for the editor preview: the same tokens and a simplified
 * copy of the launcher layout. It lives in the shadow root of the preview, next to the CSS
 * of the theme, so neither leaks into the site.
 */

import { COLOR_TOKENS, SIZE_TOKENS } from "@/lib/themeEditor/schema";

const tokens = Object.entries({ ...COLOR_TOKENS, ...SIZE_TOKENS })
  .map(([name, value]) => `  --${name}: ${value};`)
  .join("\n");

export const MOCK_CSS = `
:host {
${tokens}
  --font-default: "Archivo Variable", system-ui, sans-serif;
  all: initial;
  display: block;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
button, input { font: inherit; color: inherit; background: none; border: 0; }
button { cursor: pointer; }
img { display: block; }
svg { display: block; }

.window {
  position: relative; display: flex; width: 1208px; height: 722px; overflow: hidden;
  background: var(--bg); color: var(--text);
  font-family: var(--font-body, var(--font-default)); font-size: 14px; line-height: 1.4;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3 { font-family: var(--font-heading, var(--font-body, var(--font-default))); }

.sidebar { display: flex; width: 232px; flex-shrink: 0; flex-direction: column; border-right: 1px solid var(--border); background: var(--bg-soft); }
.brand { display: flex; height: 56px; align-items: center; gap: 10px; padding: 0 12px 0 20px; }
.brand svg { width: 22px; height: 22px; color: var(--primary); }
.brand span { font-size: 17px; font-weight: 650; letter-spacing: -0.01em; }
.nav { display: flex; flex-direction: column; gap: 2px; padding: 8px 12px; }
.nav hr { margin: 8px 0; border: 0; border-top: 1px solid var(--border); }
.item {
  display: flex; height: 36px; width: 100%; align-items: center; gap: 12px; border: 1px solid transparent;
  border-radius: var(--radius-sm); padding: 0 12px; text-align: left; font-size: 13.5px; color: var(--text-soft);
  transition: background 0.15s ease, color 0.15s ease;
}
.item:hover { background: var(--bg-hover); color: var(--text); }
.item[data-selected="true"] { background: var(--primary-dim); color: var(--text); border-color: var(--border-strong); }
.item svg { width: 16px; height: 16px; opacity: 0.85; }
.subitem { display: block; width: 100%; border-radius: var(--radius-sm); padding: 7px 12px 7px 40px; text-align: left; font-size: 13px; color: var(--muted); }
.subitem:hover { color: var(--text); background: var(--bg-hover); }
.subitem[data-selected="true"] { color: var(--text); background: var(--bg-hover); }
.game { margin-top: auto; display: flex; align-items: center; gap: 12px; border-top: 1px solid var(--border); padding: 14px 16px 16px; }
.game img { width: 36px; height: 36px; border-radius: 8px; }
.game strong { display: block; font-size: 13px; font-weight: 600; }
.game small { display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--muted); }
.game small::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--success); }

.content { position: relative; min-width: 0; flex: 1; }
.windowbar { position: absolute; inset: 0 0 auto 0; z-index: 30; display: flex; height: 40px; align-items: center; justify-content: flex-end; gap: 2px; padding: 0 8px; }
.windowbar button { display: flex; height: 28px; width: 34px; align-items: center; justify-content: center; border-radius: 6px; color: var(--muted); }
.windowbar button:hover { background: var(--bg-hover); color: var(--text); }
.windowbar button[data-zf="windowbar.close"]:hover { background: var(--danger); color: #fff; }
.windowbar svg { width: 12px; height: 12px; }
.main { position: relative; height: 100%; overflow: hidden; }

.home { position: absolute; inset: 0; overflow: hidden; }
.home-art {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse 60% 70% at 72% 38%, rgba(120, 170, 220, 0.35), transparent 70%),
    radial-gradient(ellipse 40% 50% at 25% 20%, rgba(111, 207, 191, 0.12), transparent 70%),
    linear-gradient(160deg, #1c2b3a 0%, #0e151c 55%, #090c0f 100%);
}
.home-art::after {
  content: ""; position: absolute; right: 8%; top: 14%; width: 360px; height: 360px; border-radius: 50%;
  background: radial-gradient(circle, rgba(200, 230, 255, 0.28), transparent 65%); filter: blur(6px);
}
.home-background { position: absolute; inset: 0; pointer-events: none; }
.home-shade {
  position: absolute; inset: 0;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--bg) 45%, transparent) 0%, transparent 26%, transparent 58%, color-mix(in srgb, var(--bg) 75%, transparent) 84%, var(--bg) 100%),
    linear-gradient(90deg, color-mix(in srgb, var(--bg) 50%, transparent) 0%, transparent 36%);
}
.home-logo { position: absolute; left: 56px; top: 44px; width: 300px; height: auto; filter: drop-shadow(0 10px 30px rgba(0, 0, 0, 0.6)); }
.home-message {
  position: absolute; right: 48px; bottom: 140px; display: flex; max-width: 300px; gap: 10px; align-items: flex-start;
  border: 1px solid color-mix(in srgb, var(--danger) 30%, transparent); border-radius: var(--radius);
  background: color-mix(in srgb, var(--bg-elevated) 90%, transparent); padding: 10px 14px; font-size: 12.5px; color: var(--danger);
}
.home-bar { position: absolute; inset: auto 48px 32px 48px; display: flex; align-items: center; gap: 12px; }
.account {
  display: flex; height: 52px; width: 192px; align-items: center; gap: 10px; border: 1px solid var(--border-strong);
  border-radius: var(--radius); background: color-mix(in srgb, var(--bg-card) 90%, transparent); padding: 0 12px; text-align: left;
}
.account img { width: 30px; height: 30px; border-radius: 6px; }
.account strong { display: block; font-size: 13px; color: var(--warning); }
.account small { display: block; font-size: 11.5px; color: var(--muted); }
.play {
  display: flex; height: 52px; width: 320px; align-items: center; justify-content: center; gap: 10px;
  border-radius: var(--radius); background: var(--primary); color: var(--on-primary);
  font-size: 15px; font-weight: 700; letter-spacing: 0.02em; transition: background 0.15s ease;
}
.play:hover { background: var(--primary-hover); }
.play:active { background: var(--primary-active); }
.play svg { width: 13px; height: 13px; }
.options {
  display: flex; height: 52px; width: 52px; align-items: center; justify-content: center; border: 1px solid var(--border-strong);
  border-radius: var(--radius); background: color-mix(in srgb, var(--bg-card) 90%, transparent); color: var(--text-soft);
}
.options:hover { background: var(--bg-elevated); color: var(--text); }
.options svg { width: 16px; height: 16px; }
.dock { margin-left: auto; display: flex; gap: 8px; }
.dock-item {
  display: flex; height: 44px; width: 44px; align-items: center; justify-content: center; border: 1px solid var(--border-strong);
  border-radius: var(--radius); background: color-mix(in srgb, var(--bg-card) 80%, transparent);
}
.dock-item img { width: 28px; height: 28px; }
.dock-item[data-selected="true"] { border-color: var(--primary); box-shadow: 0 0 0 1px var(--primary); }

.page { height: 100%; overflow: hidden; padding: 48px 48px 40px; }
.page h1 { font-size: 26px; font-weight: 650; line-height: 1.15; }
.page > p { margin-top: 8px; max-width: 60ch; font-size: 13.5px; color: var(--muted); }
.cards { margin-top: 28px; display: flex; gap: 20px; }
.card { display: flex; width: 168px; flex-direction: column; align-items: center; gap: 12px; }
.card img { width: 168px; height: 224px; object-fit: contain; border-radius: var(--radius); background: var(--bg-card); border: 1px solid var(--border); padding: 12px; }
.card strong { font-size: 13px; font-weight: 600; }
.addons-head { display: flex; align-items: center; gap: 10px; margin-top: 20px; }
.list { margin-top: 16px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-card); overflow: hidden; }
.row { display: flex; align-items: flex-start; gap: 12px; padding: 12px 18px; }
.row + .row { border-top: 1px solid var(--border); }
.row strong { display: block; font-size: 13.5px; font-weight: 600; }
.row small { display: block; font-size: 12px; color: var(--muted); }
.row .spacer { flex: 1; }
.check { width: 18px; height: 18px; margin-top: 2px; border-radius: 5px; background: var(--primary); }

.settings { margin: 0 auto; display: flex; max-width: 760px; flex-direction: column; gap: 28px; padding: 48px; height: 100%; overflow: hidden; }
.settings-head { display: flex; align-items: flex-start; gap: 16px; }
.settings-head > div { flex: 1; }
.settings-head p { margin-top: 8px; font-size: 13.5px; color: var(--text-soft); max-width: 52ch; }
.settings h2 { font-size: 15px; font-weight: 650; margin-bottom: 10px; padding-left: 2px; }
.group { border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-card); }
.group-row { display: flex; align-items: center; gap: 14px; padding: 13px 18px; }
.group-row + .group-row { border-top: 1px solid var(--border); }
.group-row > div { flex: 1; }
.group-row strong { display: block; font-size: 13.5px; font-weight: 600; }
.group-row small { display: block; font-size: 12.5px; color: var(--muted); }
.toggle { width: 36px; height: 20px; border-radius: 10px; background: var(--primary); position: relative; }
.toggle::after { content: ""; position: absolute; right: 3px; top: 3px; width: 14px; height: 14px; border-radius: 50%; background: var(--on-primary); }

.btn-primary, .btn-secondary, .btn-danger {
  display: inline-flex; align-items: center; gap: 8px; border-radius: 7px; padding: 8px 16px; font-size: 13px; font-weight: 600;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.btn-primary { background: var(--primary); color: var(--on-primary); }
.btn-primary:hover { background: var(--primary-hover); }
.btn-primary:active { background: var(--primary-active); }
.btn-primary:disabled { opacity: 0.5; cursor: default; }
.btn-secondary { background: var(--bg-elevated); border: 1px solid var(--border-strong); color: var(--text-soft); font-weight: 500; }
.btn-secondary:hover { background: var(--bg-hover); color: var(--text); }
.btn-danger { background: var(--danger); color: #1b0f0d; }
.field {
  width: 100%; background: var(--bg-input); border: 1px solid var(--border-strong); border-radius: var(--radius-sm);
  color: var(--text-soft); font-size: 12.5px; padding: 9px 12px; outline: none;
}
.field:focus-visible { border-color: var(--primary); }
.field-short { width: 220px; }

.overlay { position: absolute; inset: 0; z-index: 40; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(3px); }
.modal { display: flex; width: 480px; flex-direction: column; border: 1px solid var(--border-strong); border-radius: var(--radius-lg); background: var(--bg-elevated); box-shadow: var(--shadow-lg); overflow: hidden; }
.modal-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border); padding: 16px 24px; }
.modal-header h3 { font-size: 16px; font-weight: 650; }
.modal-header button { color: var(--muted); }
.modal-body { display: flex; flex-direction: column; gap: 16px; padding: 20px 24px; }
.modal-body label { display: block; margin-bottom: 8px; font-size: 12.5px; font-weight: 600; color: var(--text-soft); }
.modal-footer { display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border); padding: 16px 24px; }

.splash { position: absolute; inset: 0; z-index: 50; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px; background: var(--bg); }
.splash svg { width: 96px; height: 96px; color: var(--primary); filter: drop-shadow(0 0 24px var(--primary-glow)); }
.splash-track { position: relative; width: 260px; height: 4px; border-radius: 2px; background: var(--bg-hover); overflow: hidden; }
.splash-progress { position: absolute; inset: 0 auto 0 0; width: 62%; border-radius: 2px; background: var(--primary); box-shadow: 0 0 10px var(--primary); }
.splash-message { font-size: 13.5px; color: var(--text-soft); }

.tooltip {
  position: absolute; z-index: 35; border: 1px solid var(--border-strong); border-radius: 7px; background: var(--bg-elevated);
  padding: 6px 10px; font-size: 12px; color: var(--text); box-shadow: var(--shadow-md); white-space: nowrap;
}

[data-zf-picked] { outline: 2px solid #6fcfbf !important; outline-offset: -2px; }
[data-zf-hovered]:not([data-zf-picked]) { outline: 1px dashed rgba(111, 207, 191, 0.8) !important; outline-offset: -1px; }
`;
