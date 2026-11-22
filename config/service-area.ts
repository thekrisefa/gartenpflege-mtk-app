/**
 * Einzugsgebiet (FK 2, TK 5): Postleitzahlen von Main-Taunus-Kreis,
 * Hochtaunuskreis und Frankfurt am Main.
 */

export type ServiceRegion = "main-taunus-kreis" | "hochtaunuskreis" | "frankfurt";

// PRÜFEN: Liste vor Livegang verifizieren
export const servicePostalCodes: Record<ServiceRegion, readonly string[]> = {
  // PRÜFEN: Liste vor Livegang verifizieren
  "main-taunus-kreis": [
    "65239", // Hochheim am Main
    "65439", // Flörsheim am Main
    "65719", // Hofheim am Taunus
    "65760", // Eschborn
    "65779", // Kelkheim (Taunus)
    "65795", // Hattersheim am Main
    "65812", // Bad Soden am Taunus
    "65817", // Eppstein
    "65824", // Schwalbach am Taunus
    "65830", // Kriftel
    "65835", // Liederbach am Taunus
    "65843", // Sulzbach (Taunus)
  ],
  // PRÜFEN: Liste vor Livegang verifizieren
  hochtaunuskreis: [
    "61250", // Usingen
    "61267", // Neu-Anspach
    "61273", // Wehrheim
    "61276", // Weilrod
    "61279", // Grävenwiesbach
    "61348", // Bad Homburg v. d. Höhe
    "61350", // Bad Homburg v. d. Höhe
    "61352", // Bad Homburg v. d. Höhe
    "61381", // Friedrichsdorf
    "61389", // Schmitten
    "61440", // Oberursel (Taunus)
    "61449", // Steinbach (Taunus)
    "61462", // Königstein im Taunus
    "61476", // Kronberg im Taunus
    "61479", // Glashütten
  ],
  // PRÜFEN: Liste vor Livegang verifizieren
  frankfurt: [
    "60306",
    "60308",
    "60310",
    "60311",
    "60312",
    "60313",
    "60314",
    "60316",
    "60318",
    "60320",
    "60322",
    "60323",
    "60325",
    "60326",
    "60327",
    "60329",
    "60385",
    "60386",
    "60388",
    "60389",
    "60431",
    "60433",
    "60435",
    "60437",
    "60439",
    "60486",
    "60487",
    "60488",
    "60489",
    "60528",
    "60529",
    "60547",
    "60549",
    "60594",
    "60596",
    "60598",
    "60599",
    "65929",
    "65931",
    "65933",
    "65934",
    "65936",
  ],
};

const allPostalCodes: ReadonlySet<string> = new Set(Object.values(servicePostalCodes).flat());

/** Entfernt alle Leerzeichen, z. B. " 657 60 " -> "65760". */
export function normalizePlz(input: string): string {
  return input.replace(/\s+/g, "");
}

/** Eine PLZ besteht aus genau fünf Ziffern. */
export function isValidPlzFormat(input: string): boolean {
  return /^\d{5}$/.test(normalizePlz(input));
}

/** Liegt die PLZ im Einzugsgebiet? */
export function isInServiceArea(input: string): boolean {
  return allPostalCodes.has(normalizePlz(input));
}

export const OUT_OF_AREA_MESSAGE = "Unser Service ist in Ihrem Ort noch nicht verfügbar.";
