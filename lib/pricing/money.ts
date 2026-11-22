import { PricingError } from "./errors";

/** Toleranz gegen Fließkomma-Rauschen (z. B. 0,49999999999). */
const EPSILON = 1e-9;

/** Kaufmännisch runden (0,5 wird aufgerundet) auf ganze Zahlen. */
export function roundHalfUp(value: number): number {
  return Math.floor(value + 0.5 + EPSILON);
}

/** Aufrunden auf ganze Zahlen, tolerant gegen Fließkomma-Rauschen. */
export function ceilTolerant(value: number): number {
  return Math.ceil(value - EPSILON);
}

/** Zahl deutsch formatiert, höchstens zwei Nachkommastellen. */
export function formatNumber(value: number): string {
  return String(Number(value.toFixed(2))).replace(".", ",");
}

/** Cent als Euro-Text, z. B. 8568 -> "85,68 €", 123456 -> "1.234,56 €". */
export function formatEuro(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const euros = Math.floor(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const rest = String(abs % 100).padStart(2, "0");
  return `${sign}${euros},${rest} €`;
}

export function formatMinutes(minutes: number): string {
  return `${formatNumber(minutes)} Min.`;
}

/** Prüft, dass eine Zahl endlich und größer als 0 ist. */
export function assertPositive(value: unknown, message: string): asserts value is number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new PricingError(message);
  }
}

/** Prüft, dass ein Wert zu den erlaubten Optionen gehört. */
export function assertOption(value: unknown, options: readonly string[], message: string): void {
  if (typeof value !== "string" || !options.includes(value)) {
    throw new PricingError(message);
  }
}

/** Wendet den Mindestpreis an und ergänzt den Rechenschritt. */
export function applyMinimum(
  cents: number,
  minimumCents: number,
  steps: string[],
  label: string,
): number {
  if (cents < minimumCents) {
    steps.push(
      `${label}: ${formatEuro(cents)} liegt unter dem Mindestpreis, es gilt der Mindestpreis ${formatEuro(minimumCents)}`,
    );
    return minimumCents;
  }
  steps.push(`${label}: ${formatEuro(cents)} (Mindestpreis ${formatEuro(minimumCents)} erreicht)`);
  return cents;
}
