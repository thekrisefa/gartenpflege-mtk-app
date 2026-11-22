import { describe, expect, it } from "vitest";
import { isInServiceArea, isValidPlzFormat, normalizePlz, servicePostalCodes } from "./service-area";

describe("PLZ-Prüfung", () => {
  it("erkennt PLZ im Einzugsgebiet", () => {
    expect(isInServiceArea("65760")).toBe(true); // Eschborn, MTK
    expect(isInServiceArea("61348")).toBe(true); // Bad Homburg, HTK
    expect(isInServiceArea("60311")).toBe(true); // Frankfurt
  });

  it("lehnt PLZ außerhalb ab", () => {
    expect(isInServiceArea("10115")).toBe(false);
    expect(isInServiceArea("65185")).toBe(false); // Wiesbaden
  });

  it("ignoriert Leerzeichen und lehnt unvollständige Eingaben ab", () => {
    expect(normalizePlz(" 657 60 ")).toBe("65760");
    expect(isInServiceArea(" 65760 ")).toBe(true);
    expect(isInServiceArea("6576")).toBe(false);
    expect(isInServiceArea("")).toBe(false);
  });

  it("prüft das Format", () => {
    expect(isValidPlzFormat("65760")).toBe(true);
    expect(isValidPlzFormat("6576")).toBe(false);
    expect(isValidPlzFormat("657a0")).toBe(false);
  });

  it("enthält keine doppelten oder fehlerhaften Einträge", () => {
    const all = Object.values(servicePostalCodes).flat();
    expect(new Set(all).size).toBe(all.length);
    for (const plz of all) expect(plz).toMatch(/^\d{5}$/);
  });
});
