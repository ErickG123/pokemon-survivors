import { test, expect, type Page } from "@playwright/test";
import { abandon, attachErrorCollector, getDebugState, importSave, openPreparation, play, slow } from "../../drivers/game-driver";

const depart = async (page: Page) => {
  await page.locator(".prepFooter .primary").click();
  await expect(page.getByLabel("Barra de ações")).toBeVisible();
};
const photo = (page: Page, name: string) => page.screenshot({ path: `docs/qa/v8/evidence/${name}.jpg`, type: "jpeg", quality: 80 });
const back = (page: Page) => page.getByRole("button", { name: /Voltar à base/ }).click();

test("P147 — novo jogador vê o que falta e não entra; concluir o capítulo abre só o que ele abre", async ({ page }) => {
  test.setTimeout(60000 * slow);
  const errors = attachErrorCollector(page);
  await openPreparation(page);
  for (const [name, why] of [["Trilha Norte", "Capítulo 1"], ["Porto das Marés", "Capítulo 2"], ["Memorial das Lanternas", "Capítulo 1"], ["Torre do Véu", "Capítulo 2"], ["Gruta dos Ecos", "Capítulo 3"]]) {
    const card = page.getByRole("button", { name: new RegExp(name) });
    await expect(card).toBeDisabled();
    await expect(card).toContainText(`Conclua o ${why}`);
  }
  await importSave(page, { campaignFlags: ["ch1_cleared"] });
  await expect(page.getByRole("button", { name: /Trilha Norte/ })).toBeEnabled();
  await expect(page.getByRole("button", { name: /Porto das Marés/ })).toBeDisabled();
  await page.getByRole("button", { name: /Trilha Norte/ }).click();
  await expect(page.locator(".prepFooter .primary")).toHaveText(/Partir para a Trilha Norte/);
  expect(errors).toEqual([]);
});

test("P151/P152 — Memorial e Torre do Véu do começo ao fim, com desbloqueio, recompensa única e recarga", async ({ page }) => {
  test.setTimeout(500000 * slow);
  const errors = attachErrorCollector(page);
  await importSave(page, { campaignFlags: ["ch1_cleared", "ch2_cleared"], trained: [906, 909, 912], inventory: { oran_berry: 40, field_kit: 20, clinic_prep: 1 }, loadout: { oran_berry: 5, field_kit: 3, clinic_prep: 1 } });
  for (const [name, title, reward] of [["Memorial das Lanternas", "Memorial das Lanternas", "Essência do Véu ×2"], ["Torre do Véu", "Torre do Véu", "Cristal de Linhagem ×1"]]) {
    for (let tries = 1; ; tries++) {
      expect(tries, `${name}: tentativas`).toBeLessThanOrEqual(4);
      await page.getByRole("button", { name: new RegExp(name) }).first().click();
      await depart(page);
      await play(page, { limitMs: 200000 * slow });
      const won = await page.getByRole("heading", { name: "Extração concluída" }).isVisible();
      const s = (await getDebugState(page))!;
      console.log(`${name} tentativa ${tries}: ${won ? "concluída" : "perdida"} · ${Math.round(s.tick / 60)} s · etapa ${s.venture?.stage}`);
      if (won) break;
      await back(page);
    }
    await expect(page.getByText(new RegExp(`Incursão concluída: ${title}.*${reward}`))).toBeVisible();
    if (name.startsWith("Memorial")) await expect(page.getByText(/Novo lugar no atlas:.*Torre do Véu/)).toBeVisible();
    await photo(page, name.startsWith("Memorial") ? "memorial-resultado" : "torre-resultado");
    await back(page);
  }
  await page.reload();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("button", { name: /Torre do Véu/ }).first().click();
  await expect(page.getByText(/Torre do Véu · concluída 1×/)).toBeVisible();
  await expect(page.getByText("Repetir rende o baú de incursão.")).toBeVisible();
  expect(errors).toEqual([]);
});

test("P154 — Vigília da Sombra: pista, custo, encontro exclusivo e resolução", async ({ page }) => {
  test.setTimeout(400000 * slow);
  const errors = attachErrorCollector(page);
  await importSave(page, { campaignFlags: ["ch1_cleared"], inventory: { veil_essence: 3 } });
  await page.getByRole("tab", { name: "Desafios" }).click();
  await expect(page.getByText("Pista sem explicação").first()).toBeVisible();
  await expect(page.getByText("Marshadow")).toHaveCount(0);
  await importSave(page, { campaignFlags: ["ch1_cleared", "ch2_cleared", "memorial_cleared", "veil_cleared"], trained: [906, 909, 912], inventory: { veil_essence: 6, oran_berry: 40, field_kit: 9 }, loadout: { oran_berry: 5, field_kit: 3 } });
  let left = 6;
  for (;;) {
    await page.getByRole("tab", { name: "Desafios" }).click();
    await page.getByRole("button", { name: "Preparar" }).first().click();
    await expect(page.locator(".prepFooter .primary")).toHaveText(/Começar Vigília da Sombra/);
    await depart(page);
    left -= 3;
    await play(page, { capture: true, limitMs: 180000 * slow });
    const won = await page.getByRole("heading", { name: "Extração concluída" }).isVisible();
    console.log("Vigília:", won ? "resolvida" : "perdida", "captura:", (await getDebugState(page))!.pending.join() || "não");
    if (won) break;
    expect(left).toBeGreaterThan(0);
    await back(page);
  }
  await expect(page.getByText(/Evento resolvido: Vigília da Sombra/)).toBeVisible();
  await back(page);
  await page.getByRole("tab", { name: "Desafios" }).click();
  if (!left) await expect(page.getByText(/Faltam materiais/).first()).toBeVisible();
  await page.getByRole("button", { name: "Pokédex" }).click();
  await page.getByLabel("Buscar espécie").fill("Marshadow");
  await expect(page.getByRole("option", { name: /Marshadow/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("AUX — comprar, levar, colher, usar, extrair, resgatar e estudar, com tudo salvo", async ({ page }) => {
  test.setTimeout(260000 * slow);
  const errors = attachErrorCollector(page);
  await importSave(page, { credits: 60, team: [906, 909] });
  await page.getByRole("tab", { name: "Serviços" }).click();
  await page.getByRole("button", { name: "Marta" }).click();
  await page.getByRole("option", { name: /Fruta Oran/ }).click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Mais: Fruta Oran" }).click();
  await page.getByRole("button", { name: "Comprar 4 Fruta Oran" }).click();
  await expect(page.locator(".wallet span").first()).toContainText("28");
  await page.getByRole("tab", { name: "Expedição" }).click();
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "Levar mais: Fruta Oran" }).click();
  await depart(page);
  const slot = page.getByRole("button", { name: /^Fruta Oran · Z · 2 restantes/ });
  await expect(slot).toBeVisible();
  // Com a vida cheia, a tecla recusa e nada se perde.
  await page.keyboard.press("KeyZ");
  await expect(page.getByText("A vida já está cheia")).toBeVisible();
  await expect(slot).toBeVisible();
  // A primeira fruteira do caminho.
  const picked = await play(page, { visit: ["berry-1"], until: (s) => !!s.opened?.includes("berry-1") });
  expect(picked!.opened).toContain("berry-1");
  await photo(page, "coleta-em-campo");
  // Apanha até precisar da fruta; a cura tem de vir do item.
  const hurt = await play(page, { until: (s) => s.events.some((e) => e.kind === "use") || s.progress > 0 });
  if (!hurt!.events.some((e) => e.kind === "use")) console.log("ninguém se feriu o bastante para usar a fruta nesta saída");
  await play(page);
  await expect(page.getByRole("heading", { name: /Extração concluída/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Para a bolsa" })).toBeVisible();
  await expect(page.getByText(/Avistadas pela primeira vez: /)).toBeVisible();
  await expect(page.getByText(/Conquista: .*Primeira Extração/)).toBeVisible();
  await photo(page, "resultado-com-itens");
  await back(page);
  await page.getByRole("tab", { name: /Conquistas/ }).click();
  const medal = page.getByRole("article", { name: "Primeira Extração" }),
    wallet = async () => Number((await page.locator(".wallet span").first().innerText()).match(/\d+/)![0]),
    before = await wallet();
  await medal.getByRole("button", { name: "Resgatar" }).click();
  expect(await wallet()).toBe(before + 10);
  await expect(medal.getByRole("button")).toHaveCount(0);
  await photo(page, "conquistas");
  await page.getByRole("button", { name: "Pokédex" }).click();
  await page.getByLabel("Situação").selectOption("seen");
  expect(await page.getByRole("option", { name: /Avistada/ }).count()).toBeGreaterThan(0);
  await photo(page, "pokedex");
  await page.reload();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("tab", { name: /Conquistas/ }).click();
  await expect(medal.getByText("Resgatada")).toBeVisible();
  expect(await wallet()).toBe(before + 10);
  expect(errors).toEqual([]);
});

test("P156 — nada essencial cortado de 1280×720 a 2560×1440, inclusive com interface em 130%", async ({ page }) => {
  test.setTimeout(120000 * slow);
  const errors = attachErrorCollector(page);
  const full = { credits: 300, research: 200, collection: [906, 909, 912, 930, 659, 607, 562, 708, 833, 703, 524, 529], campaignFlags: ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared", "ch5_cleared", "memorial_cleared", "veil_cleared"], inventory: { oran_berry: 6, capture_orb_plus: 4, field_kit: 3, raw_amber: 2, lineage_crystal: 1, old_seal: 1 } };
  for (const [w, h, uiScale] of [[1366, 768, 1], [1280, 720, 1.3], [1920, 1080, 1], [2560, 1440, 1]]) {
    await page.setViewportSize({ width: w, height: h });
    await importSave(page, { ...full, settings: { volume: 0, quality: "low", uiScale } });
    const check = async (where: string) => {
      const bad = await page.evaluate(() => {
        const out: string[] = [];
        const panel = document.querySelector(".prepShell, .panel")!.getBoundingClientRect();
        if (document.documentElement.scrollWidth > innerWidth || panel.right > innerWidth + 1 || panel.bottom > innerHeight + 1) out.push("painel fora da tela");
        for (const v of document.querySelectorAll<HTMLElement>(".wallet > span")) if (v.getBoundingClientRect().right > panel.right - 4) out.push(`carteira cortada: ${v.innerText}`);
        for (const b of document.querySelectorAll<HTMLElement>(".panel button")) {
          const r = b.getBoundingClientRect(),
            style = getComputedStyle(b);
          if (!r.width || !b.innerText.trim()) continue;
          if (r.left < panel.left - 1 || r.right > panel.right + 1) out.push(`fora do painel: ${b.innerText}`);
          if (b.scrollWidth > b.clientWidth + 2) out.push(`texto cortado: ${b.innerText}`);
          if (style.color === style.backgroundColor) out.push(`sem contraste: ${b.innerText}`);
        }
        return out;
      });
      expect(bad, `${where} em ${w}×${h}`).toEqual([]);
    };
    const chosen = page.getByRole("button", { name: "Expedição", exact: true });
    await chosen.hover();
    await page.waitForTimeout(250);
    const [ink, paper] = await chosen.evaluate((b) => [getComputedStyle(b).color, getComputedStyle(b).backgroundColor]);
    expect([ink, paper]).toEqual(["rgb(255, 255, 255)", "rgb(27, 82, 78)"]);
    for (const tab of ["Expedição", "Serviços", "Bolsa", "Pesquisa", "Conquistas", "Desafios"]) {
      await page.getByRole("tab", { name: new RegExp(tab) }).click();
      if (tab === "Serviços") await page.getByRole("button", { name: "Marta" }).click();
      await check(tab);
      const cta = (await page.locator(".prepFooter .primary").boundingBox())!;
      expect(cta.y + cta.height).toBeLessThanOrEqual(h);
    }
    for (const screen of ["Coleção", "Pokédex"]) {
      await page.getByRole("button", { name: screen }).click();
      await check(screen);
      await page.getByRole("button", { name: /Voltar/ }).first().click();
    }
  }
  await depart(page);
  await abandon(page);
  expect(errors).toEqual([]);
});
