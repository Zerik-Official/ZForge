import { useId, type ReactNode } from "react";
import type { ThemeAsset } from "@/lib/themeEditor/types";
import { INPUT } from "./ui";

/** A labelled field. */
export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string | null; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11.5px] font-medium text-ash">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-[11.5px] text-ember">{error}</span> : null}
      {hint && !error ? <span className="mt-1 block text-[11.5px] text-ash-dark">{hint}</span> : null}
    </label>
  );
}

/**
 * A text field that reports invalid values without refusing them, so a value can be typed
 * through invalid steps.
 */
export function TextField({
  label,
  value,
  onChange,
  placeholder,
  suggestions,
  check,
  error,
  hint,
}: {
  label: string;
  value: string | null | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
  suggestions?: string[];
  check?: (value: string) => boolean;
  error?: string;
  hint?: string;
}) {
  const list = useId();
  const text = value ?? "";
  const invalid = !!text && !!check && !check(text);
  return (
    <Field label={label} hint={hint} error={invalid ? error : null}>
      <input
        className={`${INPUT} ${invalid ? "border-ember/70" : ""}`}
        value={text}
        placeholder={placeholder}
        list={suggestions ? list : undefined}
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
      />
      {suggestions ? (
        <datalist id={list}>
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      ) : null}
    </Field>
  );
}

/** Hex value of a color for the color picker, when it has one. */
function hexOf(value: string): string | null {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!hex) return null;
  const digits = hex[1].length === 3 ? [...hex[1]].map((digit) => digit + digit).join("") : hex[1];
  return `#${digits.toLowerCase()}`;
}

/** A color field: a picker for hex colors and a text box for any CSS color. */
export function ColorField({
  label,
  value,
  onChange,
  placeholder,
  check,
  error,
}: {
  label: string;
  value: string | null | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
  check?: (value: string) => boolean;
  error?: string;
}) {
  const text = value ?? "";
  const invalid = !!text && !!check && !check(text);
  const swatch = text || placeholder || "";
  return (
    <Field label={label} error={invalid ? error : null}>
      <span className="flex items-center gap-2">
        <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-md border border-white/15" style={{ background: swatch }}>
          <input
            type="color"
            aria-label={label}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            value={hexOf(swatch) ?? "#000000"}
            onChange={(event) => onChange(event.target.value)}
          />
        </span>
        <input
          className={`${INPUT} ${invalid ? "border-ember/70" : ""}`}
          value={text}
          placeholder={placeholder}
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
        />
      </span>
    </Field>
  );
}

/** A number field; empty means no value. */
export function NumberField({
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  placeholder,
}: {
  label: string;
  value: number | null | undefined;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}) {
  return (
    <Field label={label}>
      <input
        type="number"
        className={INPUT}
        value={value ?? ""}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value === "" ? null : Number(event.target.value))}
      />
    </Field>
  );
}

/** A select of the theme files of one kind. */
export function AssetSelect({
  label,
  value,
  assets,
  onChange,
  none,
}: {
  label: string;
  value: string | null | undefined;
  assets: ThemeAsset[];
  onChange: (value: string | null) => void;
  none: string;
}) {
  const missing = !!value && !assets.some((asset) => asset.path === value);
  return (
    <Field label={label}>
      <select className={`${INPUT} cursor-pointer`} value={value ?? ""} onChange={(event) => onChange(event.target.value || null)}>
        <option value="">{none}</option>
        {missing ? <option value={value}>{value} ⚠</option> : null}
        {assets.map((asset) => (
          <option key={asset.path} value={asset.path}>
            {asset.path}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** A select of fixed options. */
export function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <select className={`${INPUT} cursor-pointer`} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** A collapsible group of fields. */
export function Section({ title, open = false, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group border-t border-white/6 py-3 first:border-t-0">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[12px] font-semibold tracking-wide text-bone-soft uppercase">
        {title}
        <span className="text-ash transition-transform group-open:rotate-90">›</span>
      </summary>
      <div className="mt-3 grid gap-3">{children}</div>
    </details>
  );
}

/** Small help text under a panel title. */
export function Help({ children }: { children: ReactNode }) {
  return <p className="text-[12px] leading-relaxed text-ash">{children}</p>;
}
