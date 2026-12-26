import { test, expect } from "@playwright/test";
import {
  attachErrorCollector,
  getDebugState,
  startExpedition,
} from "../../drivers/game-driver";

test("P122 — carrega e navega em regiões distintas (Base Âmbar e Porto das Marés) com evidência visual", async ({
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
    await page.waitForTimeout(450);
    await page.keyboard.up("KeyW");
    const s1 = await getDebugState(page);
    expect(s1!.actors[0].z).toBeLessThan(p0.z - 0.5);
    await page.screenshot({
      path: `docs/qa/v6.1/screenshots/world-${region.slug}.png`,
    });
  }

  expect(errors).toEqual([]);
});
