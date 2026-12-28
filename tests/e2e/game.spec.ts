import { test, expect } from "@playwright/test";
test("fluxo local, pausa e retorno", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("button", { name: "Fuecoco" }).click();
  await page.getByRole("button", { name: /Partir para a Floresta/ }).click();
  await expect(page.getByText("Pesquisa na floresta")).toBeVisible();
  await page.keyboard.down("KeyW");
  await page.waitForTimeout(400);
  await page.keyboard.up("KeyW");
  await page.keyboard.press("KeyE");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Pausa" })).toBeVisible();
  await page.getByRole("button", { name: "Abandonar e ver resultado" }).click();
  await expect(
    page.getByRole("heading", { name: "Expedição encerrada" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Voltar à base" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Coleção" }).click();
  await expect(page.getByText("abandon")).toBeVisible();
  expect(errors).toEqual([]);
});
