import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { addDays, berlinToday, bookingWindow } from "../lib/orders/dates";

const FOTO = path.join(__dirname, "fixtures", "test-foto.jpg");

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const PUBLISHABLE = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const SECRET = process.env.SUPABASE_SECRET_KEY;
const configured = Boolean(URL && PUBLISHABLE && SECRET);

/** Adresse, Laubbeseitigung 300 m² viel (150 €, 2 Std.) mit Foto, bis zur Terminwahl. */
async function bisZurTerminwahl(page: Page) {
  await page.goto("/");
  await page.getByLabel("Straße und Hausnummer").fill("Hauptstraße 1");
  await page.getByLabel("PLZ").fill("65760");
  await page.getByLabel("Ort", { exact: true }).fill("Eschborn");
  await page.getByRole("button", { name: "Weiter zur Leistungsauswahl" }).click();
  await page.getByRole("link", { name: /^Laubbeseitigung/ }).click();
  await page.getByLabel("Schwerpunktfläche in m²").fill("300");
  await page.getByRole("radio", { name: "Viel", exact: true }).check();
  await page.getByLabel("Fotos auswählen").setInputFiles(FOTO);
  await page.getByRole("button", { name: "Speichern und weiter" }).click();
  await page.getByRole("link", { name: "Nein, weiter zur Übersicht" }).click();
  await page.getByRole("button", { name: "Weiter zum Termin" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Wann soll es losgehen?" })).toBeVisible();
}

test.describe("ohne Datenbank", () => {
  test.skip(configured, "Nur ohne Supabase-Zugangsdaten sinnvoll");

  test("Terminseite zeigt den Hinweis Datenbank nicht verbunden", async ({ page }) => {
    await bisZurTerminwahl(page);
    await expect(page.getByText("Datenbank nicht verbunden")).toBeVisible();
    await expect(page.getByRole("button", { name: "Weiter zu den Kontaktdaten" })).toHaveCount(0);
  });

  test("Kein Tag frei: Hinweis, Team plant gerade, Kontakt als Platzhalter", async ({ page }) => {
    const today = berlinToday();
    await page.route("**/api/kalender*", (route) =>
      route.fulfill({ json: { ok: true, today, days: bookingWindow(today).map((date) => ({ date, selectable: false })) } }),
    );
    await bisZurTerminwahl(page);
    await expect(page.getByText("Unser Team plant die Termine gerade.")).toBeVisible();
    await expect(page.getByText("Kontakt: Wird vor dem Start ergänzt.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Weiter zu den Kontaktdaten" })).toBeDisabled();
  });

  test("Kalender (simuliert), Kontaktformular und Absenden ohne Datenbank", async ({ page }) => {
    const today = berlinToday();
    const free = addDays(today, 3);
    await page.route("**/api/kalender*", (route) =>
      route.fulfill({
        json: { ok: true, today, days: bookingWindow(today).map((date) => ({ date, selectable: date === free })) },
      }),
    );
    await bisZurTerminwahl(page);
    await expect(page.locator("[data-date]")).toHaveCount(30);
    await expect(page.locator(`[data-date="${addDays(today, 1)}"]`)).toBeDisabled();
    await page.locator(`[data-date="${free}"]`).click();
    await expect(page.getByTestId("gewaehlter-tag")).toContainText("Gewählter Tag:");
    await page.getByRole("button", { name: "Weiter zu den Kontaktdaten" }).click();

    await expect(page.getByTestId("summary-address")).toHaveText("Hauptstraße 1, 65760 Eschborn");
    await expect(page.getByTestId("summary-total")).toHaveText("150,00 €");
    await expect(page.getByText("In der Testphase erfolgt die Bezahlung nach der Ausführung.")).toBeVisible();
    await expect(page.getByRole("link", { name: "AGB" })).toHaveAttribute("href", "/agb");
    await expect(page.getByRole("link", { name: "Widerrufsbelehrung" })).toHaveAttribute("href", "/widerruf");

    // Ohne Angaben und Bestätigungen wird nicht gesendet.
    await page.getByRole("button", { name: "Verbindlich buchen" }).click();
    await expect(page.getByText("Bitte geben Sie Ihren Namen ein.")).toBeVisible();
    await expect(page.getByText("Bitte geben Sie eine gültige E-Mail-Adresse ein.")).toBeVisible();
    await expect(page.getByText(/Bitte stimmen Sie den AGB zu/)).toBeVisible();

    await page.getByLabel("Name", { exact: true }).fill("Erika Mustermann");
    await page.getByLabel("E-Mail-Adresse").fill("erika@example.com");
    await page.getByLabel("Telefonnummer").fill("06196 123456");
    await page.getByRole("checkbox", { name: /Hinweis zu möglichen Zusatzkosten/ }).check();
    await page.getByRole("checkbox", { name: /AGB/ }).check();
    await page.getByRole("checkbox", { name: /vor Ablauf der Widerrufsfrist beginnen/ }).check();
    await page.getByRole("button", { name: "Verbindlich buchen" }).click();

    // Der Server prüft alles, kann aber ohne Datenbank nichts speichern.
    await expect(page.getByRole("alert").getByText(/Datenbank nicht verbunden/)).toBeVisible();
    await expect(page).toHaveURL(/\/kontakt$/);
    await expect(page.getByRole("button", { name: "Verbindlich buchen" })).toBeEnabled();
  });
});

test("Rechtstexte sind Platzhalter", async ({ page }) => {
  for (const [url, heading] of [
    ["/agb", "AGB"],
    ["/widerruf", "Widerrufsbelehrung"],
  ]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(page.getByText("Wird vor dem Start ergänzt.")).toBeVisible();
  }
});

test("Bestätigungsseite mit ungültiger Id zeigt nicht gefunden", async ({ page }) => {
  await page.goto("/bestaetigung/keine-uuid");
  await expect(page.getByRole("heading", { level: 1, name: "Seite nicht gefunden" })).toBeVisible();
});

// Diese Tests schreiben in die Datenbank (eigene Testtage und Testaufträge, die danach aufgeräumt werden).
// Nur gegen ein Test-Projekt laufen lassen. Ohne Zugangsdaten überspringen sie sich selbst.
test.describe("mit Datenbank", () => {
  test.skip(!configured, "Supabase-Umgebungsvariablen fehlen");
  test.describe.configure({ mode: "serial" });

  const email = `e2e-${Date.now()}@example.com`;
  const freeDay = addDays(berlinToday(), 3);
  const smallDay = addDays(berlinToday(), 4);
  let db: SupabaseClient;
  const before = new Map<string, number | null>();

  test.beforeAll(async () => {
    db = createClient(URL!, SECRET!, { auth: { persistSession: false } });
    for (const [date, hours] of [
      [freeDay, 8],
      [smallDay, 1],
    ] as const) {
      const { data } = await db.from("availability").select("hours").eq("work_date", date).maybeSingle();
      before.set(date, data ? Number(data.hours) : null);
      const { error } = await db.from("availability").upsert({ work_date: date, hours }, { onConflict: "work_date" });
      if (error) throw new Error(error.message);
    }
  });

  test.afterAll(async () => {
    await db.from("orders").delete().eq("contact_email", email);
    for (const [date, hours] of before) {
      if (hours === null) await db.from("availability").delete().eq("work_date", date);
      else await db.from("availability").upsert({ work_date: date, hours }, { onConflict: "work_date" });
    }
  });

  test("Tag zu klein ist rot und nicht wählbar, freier Tag ist grün", async ({ page }) => {
    await bisZurTerminwahl(page);
    const small = page.locator(`[data-date="${smallDay}"]`);
    await expect(small).toBeDisabled();
    await expect(small).toHaveAttribute("aria-label", /nicht verfügbar/);
    const free = page.locator(`[data-date="${freeDay}"]`);
    await expect(free).toBeEnabled();
    await expect(free).toHaveAttribute("aria-label", /frei/);
    await expect(page.getByRole("button", { name: "Weiter zu den Kontaktdaten" })).toBeDisabled();
  });

  test("Buchung bis zum Absenden und zur Bestätigung", async ({ page }) => {
    await bisZurTerminwahl(page);
    await page.locator(`[data-date="${freeDay}"]`).click();
    await expect(page.getByTestId("gewaehlter-tag")).toContainText("Gewählter Tag:");
    await page.getByRole("button", { name: "Weiter zu den Kontaktdaten" }).click();

    await expect(page.getByTestId("summary-address")).toHaveText("Hauptstraße 1, 65760 Eschborn");
    await expect(page.getByText("In der Testphase erfolgt die Bezahlung nach der Ausführung.")).toBeVisible();

    // Ohne Angaben und Bestätigungen geht es nicht weiter.
    await page.getByRole("button", { name: "Verbindlich buchen" }).click();
    await expect(page.getByText("Bitte geben Sie Ihren Namen ein.")).toBeVisible();
    await expect(page.getByText(/Bitte stimmen Sie den AGB zu/)).toBeVisible();

    await page.getByLabel("Name", { exact: true }).fill("Erika Mustermann");
    await page.getByLabel("E-Mail-Adresse").fill(email);
    await page.getByLabel("Telefonnummer").fill("06196 123456");
    await page.getByRole("checkbox", { name: /Hinweis zu möglichen Zusatzkosten/ }).check();
    await page.getByRole("checkbox", { name: /AGB/ }).check();
    await page.getByRole("checkbox", { name: /vor Ablauf der Widerrufsfrist beginnen/ }).check();
    await page.getByRole("button", { name: "Verbindlich buchen" }).click();

    await expect(page).toHaveURL(/\/bestaetigung\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { level: 1, name: /Ihr Auftrag ist gebucht/ })).toBeVisible();
    await expect(page.getByText(/Eine Bestätigung per E-Mail folgt/)).toBeVisible();
    await expect(page.getByTestId("summary-total")).toHaveText("150,00 €");
    await expect(page.getByTestId("summary-address")).toHaveText("Hauptstraße 1, 65760 Eschborn");

    // Zwischenstand im Browser ist geleert.
    await expect
      .poll(() => page.evaluate(() => window.localStorage.getItem("gartenpflege-mtk:buchung:v1")))
      .toBeNull();

    // In der Datenbank: ein Auftrag mit einer Position, Preis und Dauer vom Server.
    const { data } = await db
      .from("orders")
      .select("status, payment_status, total_price_cents, total_duration_minutes, service_date, order_items(service)")
      .eq("contact_email", email);
    expect(data).toHaveLength(1);
    expect(data![0]).toMatchObject({
      status: "gebucht",
      payment_status: "offen",
      total_price_cents: 15000,
      service_date: freeDay,
    });
    expect(Number(data![0].total_duration_minutes)).toBe(120);
    expect(data![0].order_items).toEqual([{ service: "laubbeseitigung" }]);
  });
});
