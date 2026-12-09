
import { test, expect } from "@playwright/test";

test("deve carregar a página de contato", async ({ page }) => {
  await page.goto("/contact");

  await expect(
    page.getByRole("heading", { name: "Entre em Contato" })
  ).toBeVisible();
});
