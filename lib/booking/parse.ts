/**
 * Liest eine Zahl aus einem deutschen Eingabetext.
 * - Komma ist der Dezimaltrenner ("12,5").
 * - Ein Punkt gilt als Tausendertrenner, wenn er Dreiergruppen trennt ("1.000"),
 *   sonst als Dezimaltrenner ("12.5").
 * Gibt null zurück, wenn der Text keine gültige, endliche Zahl ist.
 * ANNAHME: Dieses Leseverhalten ist nicht im FK geregelt.
 */
export function parseDecimal(input: string): number | null {
  const text = input.trim().replace(/\s+/g, "");
  if (text === "") return null;
  let normalized: string;
  if (/^\d{1,3}(\.\d{3})+$/.test(text)) {
    normalized = text.replace(/\./g, "");
  } else if (/^\d+([.,]\d+)?$/.test(text)) {
    normalized = text.replace(",", ".");
  } else {
    return null;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}
