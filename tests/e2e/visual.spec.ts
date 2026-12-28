import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
test("apresentação, acessibilidade e pista de apoio", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await mkdir("docs/qa/evidence/ux", { recursive: true });
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Iniciar expedição" }),
  ).toBeVisible();
  await expect(page.locator("canvas")).toHaveAttribute(
    "data-world-ready",
    "forest",
  );
  for (const [w, h] of [
    [1280, 720],
    [1920, 1080],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await page.screenshot({ path: "docs/qa/evidence/ux/title-" + w + ".png" });
    const box = await page
      .getByRole("button", { name: "Iniciar expedição" })
      .boundingBox();
    expect(box!.x + box!.width).toBeLessThan(w);
    expect(box!.y + box!.height).toBeLessThan(h);
  }
  await page.getByRole("button", { name: "Configurações" }).click();
  await page.getByLabel("Reduzir movimento").check();
  await expect(page.locator("main")).toHaveAttribute("data-reduced", "true");
  await page.getByRole("button", { name: "Voltar à base" }).click();
  await page.getByRole("button", { name: "Laboratório" }).click();
  await page.getByLabel("Pista de apoio").check();
  await page.getByLabel("Câmera").fill("30");
  await page.getByLabel("Zoom").fill("1.5");
  await page.getByRole("button", { name: "Congelar" }).click();
  await page.getByRole("button", { name: "Avançar quadro" }).click();
  await expect(page.getByText(/erro .* m/)).toBeVisible();
  await expect
    .poll(async () =>
      page.evaluate(() =>
        Math.max(
          0,
          ...(window.__expeditionsDebug?.grounding() || []).map(
            (c) => c.worldError,
          ),
        ),
      ),
    )
    .toBeLessThan(0.00001);
  await page.getByRole("button", { name: "Ocultar painel" }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: "docs/qa/evidence/ux/grounding-track.png" });
  await page.getByRole("button", { name: "Mostrar painel" }).click();
  await page.getByLabel("Mostrar apoio e colisão").check();
  await page.getByRole("button", { name: "Ocultar painel" }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "docs/qa/evidence/ux/grounding-debug.png" });
  await page.getByRole("button", { name: "Mostrar painel" }).click();
  await page.getByRole("button", { name: "Voltar à base" }).click();
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole("button", { name: /Partir para a Floresta/ }).click();
  await expect(page.getByText("Pesquisa na floresta")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("heading", { name: "Mapa de campo" }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Pausa" })).toBeVisible();
  await page.screenshot({ path: "docs/qa/evidence/ux/pause.png" });
  expect(errors).toEqual([]);
});
