import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const FOTO = path.join(__dirname, "fixtures", "test-foto.jpg");

/** Preisanzeige der sichtbaren Seite; verdeckte, zwischengespeicherte Seiten zählen nicht. */
const preis = (page: Page) => page.locator('[data-testid="price"]:visible');

async function adresseEingeben(page: Page, plz: string, ort: string) {
  await page.goto("/");
  await page.getByLabel("Straße und Hausnummer").fill("Hauptstraße 1");
  await page.getByLabel("PLZ").fill(plz);
  await page.getByLabel("Ort", { exact: true }).fill(ort);
}

async function laubAnlegen(page: Page) {
  await page.getByRole("link", { name: /^Laubbeseitigung/ }).click();
  await page.getByLabel("Schwerpunktfläche in m²").fill("300");
  await page.getByRole("radio", { name: "Viel", exact: true }).check();
  await page.getByLabel("Fotos auswählen").setInputFiles(FOTO);
  await expect(page.getByAltText("Vorschau: test-foto.jpg")).toBeVisible();
  await expect(preis(page)).toHaveText("150,00 €");
  await page.getByRole("button", { name: "Speichern und weiter" }).click();
}

test("Buchung: Heckenschnitt und Laub bis zur Übersicht", async ({ page }) => {
  await adresseEingeben(page, "65760", "Eschborn");
  await page.getByRole("button", { name: "Weiter zur Leistungsauswahl" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Welche Leistung möchten Sie buchen?" })).toBeVisible();
  // "Sonstige Leistung" ist sichtbar, aber noch nicht bedienbar.
  await expect(page.getByText("Sonstige Leistung anfragen")).toBeVisible();
  await expect(page.getByText("Bald verfügbar")).toBeVisible();

  // Heckenschnitt: eine Hecke, 12 m, 0,8 bis 1,5 m, alle Teile, mittel, ohne starken Rückschnitt, gut erreichbar.
  await page.getByRole("link", { name: /^Heckenschnitt/ }).click();
  await page.getByLabel("Länge in Metern").fill("12");
  await page.getByRole("radio", { name: "0,8 bis 1,5 m", exact: true }).check();
  for (const teil of ["Oberseite", "Vorderseite", "Rückseite"]) {
    await page.getByRole("checkbox", { name: teil }).check();
  }
  await page.getByRole("radio", { name: "Mittel", exact: true }).check();
  await page.getByRole("radio", { name: "Nein", exact: true }).check();
  await page.getByRole("radio", { name: "Gut erreichbar", exact: true }).check();
  await page.getByLabel("Fotos auswählen").setInputFiles(FOTO);
  await expect(page.getByAltText("Vorschau: test-foto.jpg")).toBeVisible();
  await expect(preis(page)).toHaveText("85,68 €");
  await page.getByRole("button", { name: "Hecke speichern" }).click();
  await page.getByRole("button", { name: "Fertig, weiter" }).click();

  // Weitere Leistung: ja, Laubbeseitigung 300 m² viel mit Foto.
  await expect(page.getByRole("heading", { level: 1, name: "Weitere Leistung hinzufügen?" })).toBeVisible();
  await page.getByRole("link", { name: "Ja, weitere Leistung" }).click();
  await laubAnlegen(page);
  await page.getByRole("link", { name: "Nein, weiter zur Übersicht" }).click();

  // Übersicht
  await expect(page.getByRole("heading", { level: 1, name: "Ihre Übersicht" })).toBeVisible();
  await expect(page.getByTestId("leistung-heckenschnitt").getByTestId("leistung-preis")).toHaveText("85,68 €");
  await expect(page.getByTestId("leistung-laubbeseitigung").getByTestId("leistung-preis")).toHaveText("150,00 €");
  await expect(page.getByRole("radio", { name: /^Basis/ })).toBeChecked();
  const gesamt = page.getByRole("region", { name: "Gesamt" });
  await expect(gesamt.getByTestId("price")).toHaveText("235,68 €");
  await expect(gesamt.getByTestId("duration")).toHaveText("4 Std.");

  await page.getByRole("button", { name: "Weiter zum Termin" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Wann soll es losgehen?" })).toBeVisible();
});

test("Adresse außerhalb des Einzugsgebiets zeigt den Hinweis", async ({ page }) => {
  await adresseEingeben(page, "10115", "Berlin");
  await expect(page.getByText("Unser Service ist in Ihrem Ort noch nicht verfügbar.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Weiter zur Leistungsauswahl" })).toBeDisabled();
});

test("Zwischenstand bleibt nach dem Neuladen, Fotos müssen erneut hinzugefügt werden", async ({ page }) => {
  await adresseEingeben(page, "60311", "Frankfurt am Main");
  await page.getByRole("button", { name: "Weiter zur Leistungsauswahl" }).click();
  await laubAnlegen(page);
  await page.getByRole("link", { name: "Nein, weiter zur Übersicht" }).click();
  await expect(page.getByRole("button", { name: "Weiter zum Termin" })).toBeEnabled();

  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Ihre Übersicht" })).toBeVisible();
  await expect(page.getByTestId("leistung-laubbeseitigung").getByTestId("leistung-preis")).toHaveText("150,00 €");
  await expect(page.getByText(/Angaben oder Fotos fehlen/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Weiter zum Termin" })).toBeDisabled();

  // Foto erneut hinzufügen, dann geht es weiter.
  await page.getByRole("link", { name: "Laubbeseitigung bearbeiten" }).click();
  await expect(page.getByLabel("Schwerpunktfläche in m²")).toHaveValue("300");
  await page.getByLabel("Fotos auswählen").setInputFiles(FOTO);
  await page.getByRole("button", { name: "Speichern und weiter" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Ihre Übersicht" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Weiter zum Termin" })).toBeEnabled();
});

test("Pflichtangaben und Foto-Regeln", async ({ page }) => {
  await adresseEingeben(page, "65760", "Eschborn");
  await page.getByRole("button", { name: "Weiter zur Leistungsauswahl" }).click();
  await page.getByRole("link", { name: /^Rasenmähen/ }).click();

  await page.getByRole("button", { name: "Speichern und weiter" }).click();
  await expect(page.getByText("Bitte geben Sie die Rasenfläche in m² ein (größer als 0).")).toBeVisible();
  await expect(page.getByText("Bitte fügen Sie mindestens ein Foto hinzu.")).toBeVisible();

  // Nicht erlaubtes Format und zu große Datei werden abgelehnt.
  await page.getByLabel("Fotos auswählen").setInputFiles({
    name: "bild.gif",
    mimeType: "image/gif",
    buffer: Buffer.from("GIF89a"),
  });
  await expect(page.getByText(/nicht erlaubtes Format/)).toBeVisible();
  await page.getByLabel("Fotos auswählen").setInputFiles({
    name: "gross.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.alloc(10 * 1024 * 1024 + 1),
  });
  await expect(page.getByText("„gross.jpg“ ist größer als 10 MB.")).toBeVisible();

  // Foto hinzufügen und wieder entfernen.
  await page.getByLabel("Fotos auswählen").setInputFiles(FOTO);
  await page.getByRole("button", { name: "Foto entfernen: test-foto.jpg" }).click();
  await expect(page.getByAltText("Vorschau: test-foto.jpg")).toHaveCount(0);
});

test("Mehrere Hecken anlegen, bearbeiten und löschen, Unkraut-Bereich anlegen", async ({ page }) => {
  await adresseEingeben(page, "61348", "Bad Homburg");
  await page.getByRole("button", { name: "Weiter zur Leistungsauswahl" }).click();
  await page.getByRole("link", { name: /^Heckenschnitt/ }).click();

  async function heckeAusfuellen(laenge: string) {
    await page.getByLabel("Länge in Metern").fill(laenge);
    await page.getByRole("radio", { name: "bis 0,8 m", exact: true }).check();
    await page.getByRole("checkbox", { name: "Oberseite" }).check();
    await page.getByRole("radio", { name: "Leicht", exact: true }).check();
    await page.getByRole("radio", { name: "Nein", exact: true }).check();
    await page.getByRole("radio", { name: "Gut erreichbar", exact: true }).check();
    await page.getByLabel("Fotos auswählen").setInputFiles(FOTO);
  }

  await heckeAusfuellen("30");
  await page.getByRole("button", { name: "Hecke speichern" }).click();
  await page.getByRole("button", { name: "Weitere Hecke hinzufügen" }).click();
  await heckeAusfuellen("60");
  await page.getByRole("button", { name: "Hecke speichern" }).click();
  await expect(page.getByRole("heading", { name: "Hecke 2" })).toBeVisible();

  // Hecke 2 bearbeiten: Der Wert aus dem Speicher ist vorbelegt.
  await page.getByRole("button", { name: "Hecke 2 bearbeiten" }).click();
  await expect(page.getByLabel("Länge in Metern")).toHaveValue("60");
  await page.getByLabel("Länge in Metern").fill("90");
  await page.getByRole("button", { name: "Hecke speichern" }).click();
  await expect(page.getByText(/^90 m · /)).toBeVisible();

  // Hecke 1 löschen.
  await page.getByRole("button", { name: "Hecke 1 löschen" }).click();
  await page.getByRole("button", { name: "Ja, löschen" }).click();
  await expect(page.getByRole("heading", { name: "Hecke 2" })).toHaveCount(0);
  await expect(page.getByText(/^90 m · /)).toBeVisible();
  await page.getByRole("button", { name: "Fertig, weiter" }).click();

  // Unkraut: ein Bereich (Kante auf Pflaster).
  await page.getByRole("link", { name: "Ja, weitere Leistung" }).click();
  await page.getByRole("link", { name: /^Unkrautentfernung/ }).click();
  await page.getByRole("radio", { name: "Pflaster und Bordstein", exact: true }).check();
  await page.getByRole("radio", { name: "Kante", exact: true }).check();
  await page.getByLabel("Länge in Metern").fill("10");
  await page.getByRole("radio", { name: "Wenig", exact: true }).check();
  await page.getByLabel("Fotos auswählen").setInputFiles(FOTO);
  await page.getByRole("button", { name: "Bereich speichern" }).click();
  await page.getByRole("button", { name: "Fertig, weiter" }).click();
  await page.getByRole("link", { name: "Nein, weiter zur Übersicht" }).click();

  // Premium wählen: Gesamtpreis ändert sich, Entfernen einer Leistung funktioniert.
  const gesamt = page.getByRole("region", { name: "Gesamt" });
  const basisPreis = await gesamt.getByTestId("price").textContent();
  await page.getByRole("radio", { name: /^Premium/ }).check();
  await expect(gesamt.getByTestId("price")).not.toHaveText(basisPreis!);
  await page.getByRole("button", { name: "Unkrautentfernung entfernen" }).click();
  await page.getByRole("button", { name: "Ja, entfernen" }).click();
  await expect(page.getByTestId("leistung-unkrautentfernung")).toHaveCount(0);
});
