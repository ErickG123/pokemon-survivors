import { test, expect } from "@playwright/test";

test("P64A/P65/P66/P54A — preparação responsiva, HUD, manual, serviços e encounter inspector", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Iniciar expedição" }).click();

  // Check sticky CTA visibility across target viewports
  for (const [width, height] of [
    [1366, 768],
    [1920, 1080],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height });
    const cta = page.getByRole("button", { name: /Partir para a Floresta/ });
    await expect(cta).toBeVisible();
    const box = await cta.boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(height);
  }

  // Base & Serviços tab
  await page.getByRole("tab", { name: "Serviços" }).click();
  await page.getByRole("button", { name: "Enfermeiro Caio" }).click();
  await expect(page.getByRole("button", { name: /Fazer preparo/ })).toBeVisible();

  // Manual de Campo + 12 lessons + spoiler filter
  await page.getByRole("button", { name: "Manual" }).click();
  await page.getByLabel("Buscar no manual").fill("captura");
  await expect(page.getByText("Captura, Coleção e Evolução")).toBeVisible();
  await page.getByLabel("Buscar no manual").fill("furia");
  await expect(page.getByText(/Nenhum tópico encontrado/)).toBeVisible();
  await page.getByRole("button", { name: /Lições/ }).click();
  await expect(page.getByText(/12\. Guardiões e Telegráficos/)).toBeVisible();
  await page.getByRole("button", { name: "← Voltar à base" }).click();

  // Lab Encounter Inspector
  await page.getByRole("button", { name: "Laboratório" }).click();
  await page.getByRole("button", { name: "Encounter Inspector" }).click();
  await expect(page.getByText(/Histograma \(200 seeds\):/)).toBeVisible();
  await page.getByRole("button", { name: "← Voltar à base" }).click();

  // Enter game and toggle minimap
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.getByRole("button", { name: /Partir para a Floresta/ }).click();
  await expect(page.getByLabel("Barra de ações")).toBeVisible();
  await page.getByRole("button", { name: "Recolher minimapa" }).click();
  await expect(
    page.getByRole("button", { name: "Expandir minimapa" }),
  ).toBeVisible();

  expect(errors).toEqual([]);
});
