import { test, expect } from "@playwright/test";
import { attachErrorCollector, getDebugState, lightQuality, openPreparation, play, slow, startExpedition, waypoint } from "../../drivers/game-driver";

const chapters: [string, number][] = [["Cap. 1", 12345], ["Cap. 2", 12346], ["Cap. 3", 23456], ["Cap. 4", 34567], ["Cap. 5", 45678]];

test("P139 — campanha completa, do Cap. 1 ao Cap. 5, em sequência e no mesmo save", async ({ page }) => {
  test.setTimeout(600000 * slow);
  const errors = attachErrorCollector(page);
  await lightQuality(page);
  await openPreparation(page);
  for (const name of ["Fuecoco", "Quaxly"]) await page.getByRole("button", { name: new RegExp(`^${name}`) }).click();
  const attempts: number[] = [];
  for (const [i, [chapter, seed]] of chapters.entries()) {
    let tries = 0;
    for (;;) {
      expect(++tries, `${chapter}: tentativas`).toBeLessThanOrEqual(5);
      await page.getByRole("button", { name: new RegExp(chapter.replace(".", "\\.")) }).click();
      // O que sobrou de créditos vira preparo, como faria quem acabou de perder.
      await page.getByRole("tab", { name: "Serviços" }).click();
      await page.getByRole("button", { name: "Enfermeiro Caio" }).click();
      const prep = page.getByRole("button", { name: /Fazer preparo/ });
      if (await prep.isEnabled()) await prep.click();
      await page.getByRole("button", { name: "Marta" }).click();
      for (const [item, times] of [["Fruta Oran", 4], ["Kit de Primeiros Socorros", 3]] as const) {
        await page.getByRole("option", { name: new RegExp(item) }).click();
        const buy = page.getByRole("button", { name: `Comprar ${item}` });
        for (let n = 0; n < times && (await buy.isEnabled()); n++) await buy.click();
      }
      await page.getByRole("tab", { name: "Expedição" }).click();
      for (const item of ["Kit de Primeiros Socorros", "Fruta Oran"]) {
        const more = page.getByRole("button", { name: `Levar mais: ${item}` });
        while ((await more.count()) && (await more.isEnabled())) await more.click();
      }
      await page.getByRole("button", { name: /Partir para|Ir à praça|Entrar no|Subir a|Descer à/ }).click();
      await expect(page.getByLabel("Barra de ações")).toBeVisible();
      expect((await getDebugState(page))!.world.seed).toBe(seed);
      await play(page);
      const won = await page.getByRole("heading", { name: "Extração concluída" }).isVisible(),
        end = (await getDebugState(page))!;
      console.log(`${chapter} tentativa ${tries}: ${end.result?.outcome ?? "sem resultado"} · ${Math.round(end.tick / 60)} s de jogo · ${end.defeated} derrotados`);
      if (won) await expect(page.getByText(new RegExp(`Missão cumprida: ${chapter.replace(".", "\\.")}`))).toBeVisible();
      await page.getByRole("button", { name: /Voltar à base/ }).click();
      if (won) break;
    }
    attempts.push(tries);
    await expect(page.getByText(new RegExp(`Missão de Campanha \\(${i + 1}/5\\)`))).toBeVisible();
  }
  console.log("tentativas por capítulo:", attempts.join(", "));
  await page.reload();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await expect(page.getByText(/Missão de Campanha \(5\/5\)/)).toBeVisible();
  await page.getByRole("tab", { name: "Desafios" }).click();
  await expect(page.getByRole("button", { name: "Selecionar" }).first()).toBeEnabled();
  expect(errors).toEqual([]);
});

test("P131/P135/P138 — dicas por ação, amostra, captura com contexto e registro na coleção", async ({ page }) => {
  test.setTimeout(200000 * slow);
  const errors = attachErrorCollector(page);
  await lightQuality(page);
  await startExpedition(page, { addMember: "Quaxly" });
  const hint = page.locator(".tutorialHint");
  await expect(hint).toContainText("1/7");
  await expect(hint).toContainText("Siga a trilha");
  const mid = await play(page, { visit: ["sample-1"], until: (s) => !!s.opened?.includes("sample-1") });
  expect(mid!.opened).toEqual(["sample-1"]);
  await expect(page.getByText(/Amostras 1 de 3/)).toBeVisible();
  await expect(hint).not.toContainText("Siga a trilha");
  const before = (await getDebugState(page))!.balls;
  await play(page, { capture: true, until: (s) => s.pending.length > 0 || s.balls < before - 3 });
  const s = (await getDebugState(page))!;
  expect(s.pending.length).toBeGreaterThan(0);
  expect(s.balls).toBeLessThan(before);
  await play(page);
  await expect(page.getByRole("heading", { name: "Extração concluída" })).toBeVisible();
  await expect(page.locator(".capturedRow figure").first()).toBeVisible();
  await expect(page.getByText(/Experiência: /)).toBeVisible();
  await page.getByRole("button", { name: /Voltar à base/ }).click();
  await page.getByRole("button", { name: "Manual" }).click();
  await page.getByRole("button", { name: /Lições/ }).click();
  expect(Number((await page.getByRole("button", { name: /Lições \(/ }).innerText()).match(/\d+/)![0])).toBeGreaterThanOrEqual(4);
  await page.getByRole("button", { name: "← Voltar à base" }).click();
  await page.getByRole("button", { name: "Coleção" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Coleção" }).click();
  await expect(page.getByRole("option").nth(2)).toBeVisible();
  expect(errors).toEqual([]);
});

test("P137 — andar até a clínica da base abre o serviço e o jogo continua depois", async ({ page }) => {
  test.setTimeout(120000 * slow);
  const errors = attachErrorCollector(page);
  await lightQuality(page);
  await startExpedition(page, { region: "Base Âmbar" });
  const r = (await getDebugState(page))!;
  const held = new Set<string>();
  // Primeiro a porta na praça; lá dentro, o balcão.
  for (const [id, prompt] of [["clinic-in", "Atravessar a porta"], ["clinic", "Falar com o Enfermeiro Caio"]]) {
  const clinic = r.world.pois!.find((p) => p.id === id)!;
  for (let i = 0; i < 400; i++) {
    const me = (await getDebugState(page))!.actors[0];
    if (Math.hypot(me.x - clinic.x, me.z - clinic.z) < 1.8) break;
    const to = await waypoint(page, clinic),
      want = new Set<string>();
    if (to.x - me.x > 0.4) want.add("KeyD");
    if (to.x - me.x < -0.4) want.add("KeyA");
    if (to.z - me.z > 0.4) want.add("KeyS");
    if (to.z - me.z < -0.4) want.add("KeyW");
    for (const k of ["KeyW", "KeyA", "KeyS", "KeyD"]) {
      if (want.has(k) && !held.has(k)) { await page.keyboard.down(k); held.add(k); }
      if (!want.has(k) && held.has(k)) { await page.keyboard.up(k); held.delete(k); }
    }
    await page.waitForTimeout(60);
  }
  for (const k of held) await page.keyboard.up(k);
  held.clear();
  await expect(page.getByText(prompt)).toBeVisible();
  await page.keyboard.press("KeyF");
  }
  await expect(page.getByRole("dialog", { name: "Clínica de Campo" })).toBeVisible();
  const tick = (await getDebugState(page))!.tick;
  await expect(page.getByRole("button", { name: /Fazer preparo/ })).toBeDisabled();
  await page.waitForTimeout(400);
  expect((await getDebugState(page))!.tick).toBe(tick);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect.poll(async () => (await getDebugState(page))!.tick, { timeout: 5000 * slow }).toBeGreaterThan(tick);
  expect(errors).toEqual([]);
});
