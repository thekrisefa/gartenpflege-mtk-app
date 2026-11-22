/** Fehler bei ungültigen Eingaben. Die Nachricht ist für Kunden verständlich (Deutsch). */
export class PricingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PricingError";
  }
}
