import { expect, test } from "@playwright/test";

test("Startseite lädt und zeigt den Titel", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Gartenpflege MTK/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Gartenpflege MTK" }),
  ).toBeVisible();
});
