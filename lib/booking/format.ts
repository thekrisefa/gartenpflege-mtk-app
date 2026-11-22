import { formatEuro } from "../pricing";

export { formatEuro };

/**
 * Dauer für die Anzeige, z. B. 100 -> "1 Std. 40 Min.", 45 -> "45 Min.", 120 -> "2 Std.".
 * ANNAHME: Anzeige auf ganze Minuten gerundet; die Berechnung bleibt in lib/pricing.
 */
export function formatDuration(minutes: number): string {
  const total = Math.round(minutes);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} Min.`;
  return m === 0 ? `${h} Std.` : `${h} Std. ${m} Min.`;
}
