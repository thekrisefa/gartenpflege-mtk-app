import type { ReactNode } from "react";
import Link from "next/link";
import { getReferenceImage } from "@/config/reference-images";

/** Gemeinsame Gestaltung: große Touch-Flächen (mind. 48 px), klare Kontraste, Akzent #2E6B3F. */

const button =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";
export const buttonPrimary = `${button} bg-accent text-white hover:bg-accent-dark`;
export const buttonSecondary = `${button} border border-accent bg-white text-accent hover:bg-accent-soft`;
export const buttonDanger = `${button} border border-danger bg-white text-danger hover:bg-red-50`;
export const buttonQuiet = `${button} text-accent hover:bg-accent-soft`;

export const inputClass =
  "block min-h-12 w-full rounded-xl border border-zinc-400 bg-white px-4 py-3 text-base text-ink placeholder:text-zinc-500 aria-[invalid=true]:border-danger aria-[invalid=true]:border-2";

export function BackLink({ href, children = "Zurück" }: { href: string; children?: ReactNode }) {
  return (
    <Link
      href={href}
      className="-ml-2 inline-flex min-h-12 items-center gap-1 rounded-lg px-2 text-base font-medium text-accent hover:bg-accent-soft"
    >
      <span aria-hidden="true">←</span> {children}
    </Link>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-white p-4 sm:p-5 ${className}`}>{children}</div>;
}

export function Callout({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "warn" | "error";
}) {
  const tones = {
    info: "border-accent/30 bg-accent-soft text-ink",
    warn: "border-amber-600/40 bg-amber-50 text-ink",
    error: "border-danger/50 bg-red-50 text-danger",
  } as const;
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={`rounded-xl border px-4 py-3 text-base ${tones[tone]}`}
    >
      {children}
    </div>
  );
}

interface FieldProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}

/** Beschriftung, Hilfetext und Fehlermeldung für ein einzelnes Eingabefeld. */
export function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-base font-semibold">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mb-2 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** aria-Attribute, die Hilfetext und Fehler mit dem Eingabefeld verbinden. */
export function describedBy(id: string, hasHint: boolean, hasError: boolean) {
  const ids = [hasHint ? `${id}-hint` : "", hasError ? `${id}-error` : ""].filter(Boolean).join(" ");
  return { "aria-describedby": ids || undefined, "aria-invalid": hasError || undefined };
}

interface GroupProps {
  legend: string;
  hint?: ReactNode;
  error?: string;
  id: string;
  children: ReactNode;
}

/** Gruppe zusammengehöriger Auswahlfelder (Radio oder Checkbox). */
export function Group({ legend, hint, error, id, children }: GroupProps) {
  const ids = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ");
  return (
    <fieldset id={id} aria-describedby={ids || undefined} aria-invalid={error ? true : undefined}>
      <legend className="mb-1 text-base font-semibold">{legend}</legend>
      {hint ? (
        <p id={`${id}-hint`} className="mb-2 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

interface ChoiceOption<T extends string> {
  value: T;
  label: string;
}

const choiceBase =
  "flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border bg-white px-4 py-3 text-base has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:checked]:ring-2 has-[:checked]:ring-accent has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent";

/** Einfache Einfachauswahl als große Zeilen. */
export function RadioList<T extends string>({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: readonly ChoiceOption<T>[];
  value: T | "";
  onChange: (value: T) => void;
}) {
  return (
    <div className="grid gap-2">
      {options.map((o) => (
        <label key={o.value} className={`${choiceBase} border-zinc-400`}>
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            className="size-5 accent-accent"
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}

/** Mehrfachauswahl als große Zeilen. */
export function CheckboxList<T extends string>({
  name,
  options,
  values,
  onChange,
}: {
  name: string;
  options: readonly ChoiceOption<T>[];
  values: readonly T[];
  onChange: (values: T[]) => void;
}) {
  return (
    <div className="grid gap-2">
      {options.map((o) => {
        const checked = values.includes(o.value);
        return (
          <label key={o.value} className={`${choiceBase} border-zinc-400`}>
            <input
              type="checkbox"
              name={name}
              value={o.value}
              checked={checked}
              onChange={() =>
                onChange(checked ? values.filter((v) => v !== o.value) : [...values, o.value])
              }
              className="size-5 accent-accent"
            />
            {o.label}
          </label>
        );
      })}
    </div>
  );
}

/** Platzhalter bzw. Bild einer Referenzstufe (FK 4.2), gesteuert über config/reference-images.ts. */
function ReferenceTile({ referenceKey, fallbackLabel }: { referenceKey: string; fallbackLabel: string }) {
  const image = getReferenceImage(referenceKey, fallbackLabel);
  if (image.src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={image.src} alt={image.alt ?? image.label} className="aspect-[4/3] w-full rounded-lg object-cover" />
    );
  }
  return (
    <div
      aria-hidden="true"
      className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-zinc-400 bg-zinc-100 px-2 text-center text-sm text-muted"
    >
      <span className="font-medium">{image.label}</span>
      <span className="text-xs">Referenzbild folgt</span>
    </div>
  );
}

/** Auswahl mit Referenzbild-Kacheln (Verwilderung, Zustand, Laubmenge, Untergrund, Form, Bewuchs). */
export function ReferenceChoice<T extends string>({
  name,
  referencePrefix,
  options,
  value,
  onChange,
}: {
  name: string;
  /** Schlüssel-Präfix in config/reference-images.ts, z. B. "hecke.verwilderung". */
  referencePrefix: string;
  options: readonly ChoiceOption<T>[];
  value: T | "";
  onChange: (value: T) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {options.map((o) => (
        <label
          key={o.value}
          className="flex cursor-pointer flex-col gap-2 rounded-xl border border-zinc-400 bg-white p-2 has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:checked]:ring-2 has-[:checked]:ring-accent has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
        >
          <ReferenceTile referenceKey={`${referencePrefix}.${o.value}`} fallbackLabel={o.label} />
          <span className="flex min-h-10 items-center gap-2 px-1 text-base font-medium">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="size-5 shrink-0 accent-accent"
            />
            {o.label}
          </span>
        </label>
      ))}
    </div>
  );
}

/** Setzt den Fokus auf das (erste) Eingabefeld hinter einer Feld-ID, z. B. nach einem Validierungsfehler. */
export function focusField(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const target = el.matches("input,select,textarea,button") ? el : el.querySelector<HTMLElement>("input,button");
  target?.focus();
}
