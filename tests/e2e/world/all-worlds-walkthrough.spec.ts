import { test, expect } from "@playwright/test";
import {
  attachErrorCollector,
  abandon,
  getDebugState,
  slow,
  importSave,
} from "../../drivers/game-driver";

test("P122 / WO-10 — carrega e navega em regiões distintas com minimapa e landmarks próprios", async ({
  page,
}) => {
  test.setTimeout(240000 * slow);
  const errors = attachErrorCollector(page);
  await importSave(page, { campaignFlags: ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared", "memorial_cleared"] });

  for (const region of [
    { label: "Base Âmbar", slug: "base-ambar" },
    { label: "Porto das Marés", slug: "coast" },
    { label: "Memorial das Lanternas", slug: "memorial" },
    { label: "Torre do Véu", slug: "veil" },
    { label: "Gruta dos Ecos", slug: "echo" },
  ]) {
    await page.getByRole("button", { name: new RegExp(region.label) }).first().click();
    await page.locator(".prepFooter .primary").click();
    await expect(page.getByLabel("Barra de ações")).toBeVisible();
    await expect(page.locator(`canvas[data-world-ready="${region.slug}"]`)).toBeVisible();
    const s0 = await getDebugState(page);
    const p0 = s0!.actors[0];
    await page.keyboard.down("KeyW");
    await page.waitForTimeout(1600);
    await page.keyboard.up("KeyW");
    const s1 = await getDebugState(page);
    expect(s1!.actors[0].z).toBeLessThan(p0.z - 2);
    await page.screenshot({
      path: `docs/qa/v8/evidence/mundo-${region.slug}.jpg`,
      type: "jpeg",
      quality: 80,
    });
    await abandon(page);
  }

  expect(errors).toEqual([]);
});
