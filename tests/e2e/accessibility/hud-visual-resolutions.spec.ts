import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { attachErrorCollector } from "../../drivers/game-driver";

test("HUD e UI — revisão visual em 1280x720, 1366x768, 1920x1080 e 2560x1440", async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  const dir = "docs/qa/full-game-qa/screenshots";
  await mkdir(dir, { recursive: true });

  await page.goto("/");
  await page.locator('canvas[data-world-ready="forest"]').waitFor();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();

  for (const [width, height] of [
    [1280, 720],
    [1366, 768],
    [1920, 1080],
    [2560, 1440],
  ]) {
    await page.setViewportSize({ width, height });
    const cta = page.getByRole("button", { name: /Partir para a Floresta/ });
    await expect(cta).toBeVisible();
    const box = await cta.boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(height);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `${dir}/prep-${width}x${height}.png` });
  }

  await page.getByRole("button", { name: /Partir para a Floresta/ }).click();
  await expect(page.getByLabel("Barra de ações")).toBeVisible();

  for (const [width, height] of [
    [1280, 720],
    [1366, 768],
    [1920, 1080],
    [2560, 1440],
  ]) {
    await page.setViewportSize({ width, height });
    const bar = page.getByLabel("Barra de ações");
    const box = await bar.boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(height);
    await page.screenshot({ path: `${dir}/hud-${width}x${height}.png` });
  }

  expect(errors).toEqual([]);
});
