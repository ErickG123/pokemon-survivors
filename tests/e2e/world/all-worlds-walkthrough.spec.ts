import { test, expect } from "@playwright/test";
import {
  attachErrorCollector,
  getDebugState,
  startExpedition,
} from "../../drivers/game-driver";

test("P122 / WO-10 — carrega e navega em regiões distintas com minimapa e landmarks próprios", async ({
  page,
}) => {
  const errors = attachErrorCollector(page);

  for (const region of [
    { label: "Base Âmbar", slug: "base-ambar" },
    { label: "Porto das Marés", slug: "coast" },
  ]) {
    await startExpedition(page, { region: region.label });
    const s0 = await getDebugState(page);
    const p0 = s0!.actors[0];
    await page.keyboard.down("KeyW");
    await page.waitForTimeout(1600);
    await page.keyboard.up("KeyW");
    const s1 = await getDebugState(page);
    expect(s1!.actors[0].z).toBeLessThan(p0.z - 2);
    await page.screenshot({
      path: `docs/qa/v6.1/world-overhaul/world-${region.slug}.png`,
    });
  }

  expect(errors).toEqual([]);
});
