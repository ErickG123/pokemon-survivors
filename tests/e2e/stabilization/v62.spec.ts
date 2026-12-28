import { test, expect, type Page } from "@playwright/test";
import { abandon, attachErrorCollector, getDebugState, openPreparation, slow } from "../../drivers/game-driver";

const enter = async (page: Page) => {
  await page.getByRole("button", { name: /Partir para|Ir à praça|Entrar no|Subir a|Descer à/ }).click();
  await expect(page.getByLabel("Barra de ações")).toBeVisible();
};

test("ST02 — trocar região, modo ou contrato tira a missão da seleção e da expedição", async ({ page }) => {
  test.setTimeout(90000 * slow);
  const errors = attachErrorCollector(page);
  await openPreparation(page);
  const mission = page.getByRole("button", { name: /Cap\. 1 · Sinal na Clareira/ }),
    free = page.getByRole("button", { name: "Contrato livre" });
  for (const change of ["Defesa 3m", "Combate · 5 alvos", "Trilha Sul"]) {
    await mission.click();
    await expect(mission).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: new RegExp(change) }).click();
    await expect(free).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText(/saiu da seleção/)).toBeVisible();
  }
  await enter(page);
  expect((await getDebugState(page))!.missionId).toBeUndefined();
  await abandon(page);
  await mission.click();
  await enter(page);
  const r = (await getDebugState(page))!;
  expect([r.missionId, r.world.seed]).toEqual(["m1-base-sinal", 12345]);
  expect(errors).toEqual([]);
});

test("ST06 — aprender pelo estudo, equipar e usar outro golpe, com persistência", async ({ page }) => {
  test.setTimeout(90000 * slow);
  const errors = attachErrorCollector(page);
  await openPreparation(page);
  // Save de teste importado pela própria tela: 80 de experiência e pesquisa para um estudo.
  await page.getByRole("button", { name: "Configurações" }).click();
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Exportar save" }).click()]);
  const save = JSON.parse(await (await import("node:fs/promises")).readFile((await download.path())!, "utf8"));
  Object.assign(save, { research: 30, rosterMeta: { 906: { permanentXp: 80, level: 2, learnedMoves: [], equippedMoves: [] } } });
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(save)) });
  await page.getByRole("button", { name: "← Voltar à base" }).click();
  await page.getByRole("tab", { name: "Pesquisa" }).click();
  await page.getByRole("button", { name: /Estudar · 30/ }).first().click();
  await expect(page.getByText("Já conhece todos os golpes da linha")).toBeVisible();
  await expect(page.getByRole("button", { name: /Estudar · 30/ }).first()).toBeDisabled();

  await page.getByRole("button", { name: "Coleção" }).click();
  await page.getByRole("button", { name: "Equipar", exact: true }).click();
  await page.reload();
  await page.locator('canvas[data-world-ready="forest"]').waitFor();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await enter(page);
  await expect(page.getByRole("button", { name: /Garra Verde/ })).toBeVisible();
  await page.mouse.move(640, 200);
  await page.keyboard.press("Digit1");
  await expect
    .poll(async () => (await getDebugState(page))!.events.some((e) => e.kind === "cast" && e.move === "garra-verde"), { timeout: 8000 * slow })
    .toBe(true);
  expect(errors).toEqual([]);
});

test("ST04 — favicon válido, sem cair na página do jogo", async ({ request }) => {
  for (const [path, magic] of [["/favicon.ico", "00000100"], ["/favicon.svg", "3c737667"]]) {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    expect((await res.body()).subarray(0, 4).toString("hex")).toBe(magic);
  }
});
