import { expect, test } from "@playwright/test";

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
    process.env.SUPABASE_SECRET_KEY,
);

test("Admin-Login-Seite ist erreichbar", async ({ page }) => {
  await page.goto("/admin/login");
  await expect(page.getByRole("heading", { level: 1, name: "Anmeldung für das Team" })).toBeVisible();
  if (configured) {
    await expect(page.getByLabel("E-Mail-Adresse")).toBeVisible();
    await expect(page.getByLabel("Passwort")).toBeVisible();
    await expect(page.getByRole("button", { name: "Anmelden" })).toBeVisible();
  } else {
    await expect(page.getByText("Datenbank nicht verbunden")).toBeVisible();
  }
});

test("Admin-Seiten ohne Anmeldung leiten zur Anmeldung um", async ({ page }) => {
  for (const url of ["/admin", "/admin/verfuegbarkeiten", "/admin/auftraege/11111111-1111-4111-8111-111111111111"]) {
    await page.goto(url);
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole("heading", { level: 1, name: "Anmeldung für das Team" })).toBeVisible();
  }
});

test("Anmeldung mit falschen Daten zeigt eine Fehlermeldung", async ({ page }) => {
  test.skip(!configured, "Supabase-Umgebungsvariablen fehlen");
  await page.goto("/admin/login");
  await page.getByLabel("E-Mail-Adresse").fill("niemand@example.com");
  await page.getByLabel("Passwort").fill("falsches-passwort");
  await page.getByRole("button", { name: "Anmelden" }).click();
  await expect(page.getByText("E-Mail oder Passwort stimmt nicht.")).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/login$/);
});
