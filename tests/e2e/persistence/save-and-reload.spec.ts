import { test, expect } from "@playwright/test";
import { attachErrorCollector } from "../../drivers/game-driver";

test("Persistência local — configurações, equipe e importação inválida", async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Iniciar expedição" }).click();

  // Team selection persists across reload
  await page.getByRole("button", { name: "Fuecoco" }).click();
  await expect(page.getByText("Equipe · 2/3")).toBeVisible();

  await page.getByRole("button", { name: "Configurações" }).click();
  await page.getByLabel("Reduzir movimento").check();

  // Invalid save import shows readable error without crashing
  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":999}'),
  });
  await expect(page.getByRole("alert")).toContainText("Importação inválida");

  await page.reload();
  await expect(page.locator("main")).toHaveAttribute("data-reduced", "true");
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await expect(page.getByText("Equipe · 2/3")).toBeVisible();

  expect(errors).toEqual([]);
});
