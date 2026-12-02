import { useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa6";
import { ELEMENT_STATES, extensionOf, IMAGE_EXTENSIONS, validCssValue, validFamily, validName, type ElementState } from "@/lib/themeEditor/schema";
import { isEmptyLook } from "@/lib/themeEditor/styles";
import type { EditorMessages } from "@/lib/themeEditor/messages";
import type { ElementLook, ElementStyle, ThemeAsset, ThemeDraft, ThemeFrame } from "@/lib/themeEditor/types";
import { AssetSelect, ColorField, Field, NumberField, Section, SelectField, TextField } from "./controls";
import { BUTTON, INPUT } from "./ui";

/** Which look of an element is edited: the normal one, a state or a variant. */
export type LookLayer = { kind: "base" } | { kind: "state"; state: ElementState } | { kind: "variant"; name: string };

/** The look of an element at a layer. */
function lookAt(style: ElementStyle | undefined, layer: LookLayer): ElementLook {
  if (!style) return {};
  if (layer.kind === "base") return style;
  if (layer.kind === "state") return style.states?.[layer.state] ?? {};
  return style.variants?.[layer.name] ?? {};
}

const CSS_HINTS: Record<string, string[]> = {
  backgroundSize: ["cover", "contain", "100% 100%", "auto", "256px 256px"],
  backgroundPosition: ["center", "top", "bottom", "left center", "right center"],
  backgroundRepeat: ["no-repeat", "repeat", "repeat-x", "repeat-y"],
  fontSize: ["12px", "13px", "14px", "15px", "16px", "18px", "22px", "26px"],
  fontWeight: ["400", "500", "600", "650", "700", "800"],
  letterSpacing: ["0", "0.02em", "0.05em", "0.08em", "0.12em"],
  textShadow: ["0 1px 2px rgba(0, 0, 0, 0.8)", "0 0 12px rgba(255, 255, 255, 0.4)"],
  border: ["1px solid rgba(255, 255, 255, 0.12)", "2px solid #c8a24a", "none"],
  radius: ["0", "4px", "8px", "12px", "999px"],
  padding: ["8px 16px", "12px", "0"],
  opacity: ["1", "0.9", "0.75", "0.5"],
  shadow: ["0 8px 24px rgba(0, 0, 0, 0.4)", "0 0 24px rgba(200, 162, 74, 0.45)", "none"],
  backdropBlur: ["4px", "8px", "16px"],
  filter: ["brightness(1.15)", "saturate(1.3)", "grayscale(1)", "drop-shadow(0 4px 12px #000)"],
  transform: ["translateY(-1px)", "translateY(1px)", "scale(1.03)"],
  transition: ["all 0.15s ease", "background 0.2s ease", "transform 0.15s ease"],
  animation: ["forge-pulse 1.8s ease-in-out infinite alternate"],
  cursor: ["pointer", "default"],
};

const TRANSFORMS = ["", "none", "uppercase", "lowercase", "capitalize"];

/** Properties of {@link Inspector}. */
interface InspectorProps {
  name: string | null;
  draft: ThemeDraft;
  m: EditorMessages;
  layer: LookLayer;
  onLayer: (layer: LookLayer) => void;
  /** Change the style of the element; the function gets a copy it may change. */
  onStyle: (name: string, change: (style: ElementStyle) => void) => void;
}

/** Edits the look of the picked element, in each of its states and variants. */
export function Inspector({ name, draft, m, layer, onLayer, onStyle }: InspectorProps) {
  const [variantName, setVariantName] = useState("");
  if (!name) return <p className="p-4 text-[13px] text-ash">{m.inspector.empty}</p>;

  const style = draft.elements[name];
  const look = lookAt(style, layer);
  const images = Object.values(draft.assets).filter((asset: ThemeAsset) => IMAGE_EXTENSIONS.includes(extensionOf(asset.path)));
  const f = m.inspector.fields;

  /** Change the look being edited, creating its state or variant when needed. */
  function change(update: (look: ElementLook) => void) {
    if (!name) return;
    onStyle(name, (current) => {
      let target: ElementLook;
      if (layer.kind === "base") target = current;
      else if (layer.kind === "state") {
        current.states ??= {};
        target = current.states[layer.state] ??= {};
      } else {
        current.variants ??= {};
        target = current.variants[layer.name] ??= {};
      }
      update(target);
      if (layer.kind === "state" && current.states && isEmptyLook(current.states[layer.state])) delete current.states[layer.state];
    });
  }

  function set<K extends keyof ElementLook>(key: K, value: ElementLook[K] | "" | null) {
    change((target) => {
      if (value === "" || value === null || value === undefined || value === false) delete target[key];
      else target[key] = value;
    });
  }

  function setBackground(key: "color" | "image" | "frame", value: unknown) {
    change((target) => {
      const background = { ...(target.background ?? {}) } as Record<string, unknown>;
      if (value === "" || value === null || value === undefined) delete background[key];
      else background[key] = value;
      if (Object.keys(background).length) target.background = background;
      else delete target.background;
    });
  }

  function setFrame(update: (frame: ThemeFrame) => void) {
    const current = look.background?.frame;
    if (!current) return;
    const frame: ThemeFrame = { ...current, slice: [...current.slice], border: current.border ? [...current.border] : current.border };
    update(frame);
    setBackground("frame", frame);
  }

  const css = (key: keyof typeof CSS_HINTS & keyof ElementLook, label: string) => (
    <TextField
      label={label}
      value={look[key] as string | undefined}
      suggestions={CSS_HINTS[key]}
      check={validCssValue}
      error={m.inspector.invalid}
      onChange={(value) => set(key, value)}
    />
  );

  const layers: { key: string; label: string; layer: LookLayer; styled: boolean }[] = [
    { key: "base", label: m.inspector.base, layer: { kind: "base" }, styled: !isEmptyLook({ ...style, states: undefined, variants: undefined }) },
    ...ELEMENT_STATES.map((state) => ({
      key: state,
      label: m.inspector.states[state],
      layer: { kind: "state", state } as LookLayer,
      styled: !isEmptyLook(style?.states?.[state]),
    })),
    ...Object.keys(style?.variants ?? {}).map((variant) => ({
      key: `variant:${variant}`,
      label: `${m.inspector.variant}: ${variant}`,
      layer: { kind: "variant", name: variant } as LookLayer,
      styled: true,
    })),
  ];
  const layerKey = layer.kind === "base" ? "base" : layer.kind === "state" ? layer.state : `variant:${layer.name}`;
  const frame = look.background?.frame;
  const image = look.background?.image;

  return (
    <div className="flex flex-col">
      <div className="border-b border-white/6 p-4">
        <code className="text-[13px] font-semibold text-rune">{name}</code>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {layers.map((entry) => (
            <button
              key={entry.key}
              type="button"
              onClick={() => onLayer(entry.layer)}
              className={`rounded-md px-2 py-1 text-[12px] transition-colors cursor-pointer ${
                entry.key === layerKey ? "bg-rune text-on-rune" : "bg-basalt-700 text-bone-soft hover:bg-basalt-600"
              }`}
            >
              {entry.label}
              {entry.styled && entry.key !== layerKey ? <span className="ml-1 text-rune">•</span> : null}
            </button>
          ))}
        </div>
        <form
          className="mt-2 flex gap-1.5"
          onSubmit={(event) => {
            event.preventDefault();
            const variant = variantName.trim();
            if (!validName(variant)) return;
            onStyle(name, (current) => {
              current.variants = { ...(current.variants ?? {}), [variant]: current.variants?.[variant] ?? {} };
            });
            onLayer({ kind: "variant", name: variant });
            setVariantName("");
          }}
        >
          <input className={INPUT} placeholder={m.inspector.newVariant} value={variantName} onChange={(event) => setVariantName(event.target.value)} />
          <button type="submit" className={BUTTON} disabled={!validName(variantName.trim())} aria-label={m.actions.add}>
            <FaPlus />
          </button>
        </form>
        <div className="mt-2 flex gap-1.5">
          {layer.kind === "variant" ? (
            <button
              type="button"
              className={BUTTON}
              onClick={() => {
                onStyle(name, (current) => {
                  if (current.variants) delete current.variants[layer.name];
                });
                onLayer({ kind: "base" });
              }}
            >
              <FaTrash /> {m.inspector.removeVariant}
            </button>
          ) : (
            <button
              type="button"
              className={BUTTON}
              disabled={isEmptyLook(layer.kind === "base" ? { ...style, states: undefined, variants: undefined } : look)}
              onClick={() =>
                onStyle(name, (current) => {
                  if (layer.kind === "state") {
                    if (current.states) delete current.states[layer.state];
                    return;
                  }
                  for (const key of Object.keys(current)) if (key !== "states" && key !== "variants") delete current[key as keyof ElementLook];
                })
              }
            >
              <FaTrash /> {m.inspector.clear}
            </button>
          )}
        </div>
      </div>

      <div className="px-4">
        <Section title={m.inspector.sections.background} open>
          <ColorField
            label={f.backgroundColor}
            value={look.background?.color}
            check={validCssValue}
            error={m.inspector.invalid}
            onChange={(value) => setBackground("color", value)}
          />
          <AssetSelect
            label={f.backgroundImage}
            value={image?.file}
            assets={images}
            none={m.inspector.none}
            onChange={(file) => setBackground("image", file ? { ...(image ?? {}), file } : null)}
          />
          {image ? (
            <div className="grid grid-cols-3 gap-2">
              {(["size", "position", "repeat"] as const).map((part) => (
                <TextField
                  key={part}
                  label={f[`background${part[0].toUpperCase()}${part.slice(1)}`]}
                  value={image[part]}
                  suggestions={CSS_HINTS[`background${part[0].toUpperCase()}${part.slice(1)}`]}
                  check={validCssValue}
                  error={m.inspector.invalid}
                  onChange={(value) => setBackground("image", { ...image, [part]: value || null })}
                />
              ))}
            </div>
          ) : null}
          <AssetSelect
            label={f.frame}
            value={frame?.file}
            assets={images}
            none={m.inspector.none}
            onChange={(file) => setBackground("frame", file ? { slice: [12, 12, 12, 12], ...(frame ?? {}), file } : null)}
          />
          {frame ? (
            <>
              <Field label={f.slice} hint={m.inspector.frameHelp}>
                <span className="grid grid-cols-4 gap-1.5">
                  {frame.slice.map((value, index) => (
                    <input
                      key={index}
                      type="number"
                      min={0}
                      className={INPUT}
                      value={value}
                      onChange={(event) => setFrame((next) => (next.slice[index] = Number(event.target.value) || 0))}
                    />
                  ))}
                </span>
              </Field>
              <Field label={f.border}>
                <span className="grid grid-cols-4 gap-1.5">
                  {[0, 1, 2, 3].map((index) => (
                    <input
                      key={index}
                      type="number"
                      min={0}
                      className={INPUT}
                      placeholder={String(frame.slice[index])}
                      value={frame.border?.[index] ?? ""}
                      onChange={(event) =>
                        setFrame((next) => {
                          const border = next.border ? [...next.border] : [...next.slice];
                          border[index] = event.target.value === "" ? next.slice[index] : Number(event.target.value);
                          next.border = border.every((width, at) => width === next.slice[at]) ? null : (border as ThemeFrame["slice"]);
                        })
                      }
                    />
                  ))}
                </span>
              </Field>
              <label className="flex items-center gap-2 text-[12.5px] text-bone-soft">
                <input
                  type="checkbox"
                  checked={frame.fill !== false}
                  onChange={(event) =>
                    setFrame((next) => {
                      if (event.target.checked) delete next.fill;
                      else next.fill = false;
                    })
                  }
                />
                {f.fill}
              </label>
            </>
          ) : null}
        </Section>

        <Section title={m.inspector.sections.text} open>
          <ColorField label={f.color} value={look.color} check={validCssValue} error={m.inspector.invalid} onChange={(value) => set("color", value)} />
          <TextField
            label={f.fontFamily}
            value={look.fontFamily}
            check={validFamily}
            error={m.inspector.invalidFamily}
            suggestions={["Georgia", "Palatino Linotype", "Trebuchet MS", "Segoe UI", "Archivo Variable"]}
            onChange={(value) => set("fontFamily", value)}
          />
          <div className="grid grid-cols-2 gap-2">
            {css("fontSize", f.fontSize)}
            {css("fontWeight", f.fontWeight)}
            {css("letterSpacing", f.letterSpacing)}
            <SelectField
              label={f.textTransform}
              value={look.textTransform ?? ""}
              options={TRANSFORMS.map((value) => ({ value, label: value || "—" }))}
              onChange={(value) => set("textTransform", value)}
            />
          </div>
          {css("textShadow", f.textShadow)}
        </Section>

        <Section title={m.inspector.sections.box}>
          {css("border", f.border2)}
          <div className="grid grid-cols-2 gap-2">
            {css("radius", f.radius)}
            {css("padding", f.padding)}
            {css("opacity", f.opacity)}
            {css("backdropBlur", f.backdropBlur)}
          </div>
          {css("shadow", f.shadow)}
        </Section>

        <Section title={m.inspector.sections.effects}>
          {css("filter", f.filter)}
          {css("transform", f.transform)}
          {css("transition", f.transition)}
          {css("animation", f.animation)}
          {css("cursor", f.cursor)}
        </Section>

        <Section title={m.inspector.sections.image}>
          <p className="text-[11.5px] text-ash-dark">{m.inspector.imageHelp}</p>
          <AssetSelect
            label={f.imageFile}
            value={look.image?.file}
            assets={images}
            none={m.inspector.none}
            onChange={(file) => set("image", file ? { ...(look.image ?? {}), file } : null)}
          />
          {look.image ? (
            <div className="grid grid-cols-2 gap-2">
              <NumberField label={f.width} value={look.image.width} onChange={(width) => set("image", { ...look.image!, width })} />
              <NumberField label={f.height} value={look.image.height} onChange={(height) => set("image", { ...look.image!, height })} />
            </div>
          ) : null}
        </Section>

        <Section title={m.inspector.sections.visibility}>
          <label className="flex items-center gap-2 text-[12.5px] text-bone-soft">
            <input type="checkbox" checked={!!look.hidden} onChange={(event) => set("hidden", event.target.checked)} />
            {f.hidden}
          </label>
        </Section>
      </div>
    </div>
  );
}
