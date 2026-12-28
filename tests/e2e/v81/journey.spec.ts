import { test, expect, type Page } from "@playwright/test";
import { abandon, attachErrorCollector, getDebugState, importSave, play, slow, waypoint, type DebugState } from "../../drivers/game-driver";

const back = (page: Page) => page.getByRole("button", { name: /Voltar à base/ }).click();
const photo = (page: Page, name: string) => page.screenshot({ path: `docs/qa/v8.1/evidence/${name}.jpg`, type: "jpeg", quality: 80 });
const depart = async (page: Page) => {
  await page.locator(".prepFooter .primary").click();
  await expect(page.getByLabel("Barra de ações")).toBeVisible();
};
const marks = ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared", "ch5_cleared", "memorial_cleared", "veil_cleared"];
/** Equipe de quem chegou até aqui: treinada e com frutas. Nada da vitória vem pronto. */
const kit = { trained: [906, 909, 912], inventory: { oran_berry: 60, field_kit: 30, star_shard: 4, capture_orb_plus: 20 }, loadout: { oran_berry: 5, field_kit: 3, capture_orb_plus: 5 } };
/** Repete como um jogador faria: perdeu, volta e tenta de novo. */
async function conquer(page: Page, label: string, begin: () => Promise<void>, plan: Parameters<typeof play>[1] = {}, tries = 4) {
  for (let n = 1; ; n++) {
    expect(n, `${label}: tentativas`).toBeLessThanOrEqual(tries);
    await begin();
    await play(page, { limitMs: 200000 * slow, ...plan });
    const won = await page.getByRole("heading", { name: "Extração concluída" }).isVisible(),
      s = (await getDebugState(page))!;
    console.log(`${label} tentativa ${n}: ${won ? "concluída" : "perdida"} · ${Math.round(s.tick / 60)} s · etapa ${s.venture?.stage} · contidos ${s.pending.join() || "nenhum"}`);
    if (won) return s;
    if (await page.getByRole("heading", { name: "Equipe derrotada" }).isVisible()) {
      await expect(page.getByText("O que derrubou a equipe:")).toBeVisible();
      await back(page);
    } else await abandon(page);
  }
}

test("C04 — Gruta dos Ecos: do acesso à extração, salva e reaberta", async ({ page }) => {
  test.setTimeout(500000 * slow);
  const errors = attachErrorCollector(page);
  await importSave(page, { campaignFlags: marks.slice(0, 2) });
  await expect(page.getByRole("button", { name: /Gruta dos Ecos/ })).toBeDisabled();
  await importSave(page, { campaignFlags: marks, ...kit });
  await conquer(page, "Gruta dos Ecos", async () => {
    await page.getByRole("button", { name: /Gruta dos Ecos/ }).first().click();
    await depart(page);
  });
  await expect(page.getByText(/Incursão concluída: Gruta dos Ecos.*Cristal de Linhagem ×1/)).toBeVisible();
  await photo(page, "gruta-resultado");
  await page.reload();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("button", { name: /Gruta dos Ecos/ }).first().click();
  await expect(page.getByText(/Gruta dos Ecos · concluída 1×/)).toBeVisible();
  expect(errors).toEqual([]);
});

test("C04 — Vigília do Vento Alto: pista, custo, encontro exclusivo, captura própria e coleção após recarregar", async ({ page }) => {
  test.setTimeout(600000 * slow);
  const errors = attachErrorCollector(page);
  await importSave(page, { campaignFlags: marks });
  await page.getByRole("tab", { name: "Desafios" }).click();
  await expect(page.getByRole("button", { name: "Conclua a Gruta dos Ecos" })).toBeDisabled();
  await importSave(page, { campaignFlags: [...marks, "echo_cleared"], ...kit });
  let spent = 0;
  const won = await conquer(page, "Vigília do Vento Alto", async () => {
    await page.getByRole("tab", { name: "Desafios" }).click();
    await page.getByRole("button", { name: "Preparar" }).last().click();
    await expect(page.locator(".prepFooter .primary")).toHaveText(/Começar Vigília do Vento Alto/);
    await depart(page);
    spent++;
    const s = (await getDebugState(page))!;
    // Antes da etapa do chefe, nenhum restrito existe no mapa nem no elenco da saída.
    expect(s.actors.some((a) => a.species === 641) || s.cast?.includes(641)).toBeFalsy();
  }, { capture: true });
  await expect(page.getByText(/Evento resolvido: Vigília do Vento Alto/)).toBeVisible();
  await photo(page, "vento-alto-resultado");
  const caught = won.pending.includes(641);
  await back(page);
  await page.reload();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("tab", { name: "Desafios" }).click();
  await expect(page.getByText(/Vigília do Vento Alto · resolvido 1×/)).toBeVisible();
  // Um estilhaço por tentativa; a primeira conclusão não devolve nenhum, mas o sorteio da saída pode render.
  const left = Number((await page.getByText(/Tem \d+ de 1 Estilhaço Celeste/).innerText()).match(/Tem (\d+)/)![1]);
  expect(left).toBeGreaterThanOrEqual(4 - spent);
  await page.getByRole("button", { name: "Pokédex" }).click();
  await page.getByLabel("Buscar espécie").fill("Tornadus");
  await expect(page.getByRole("option", { name: /Tornadus/ })).toBeVisible();
  await back(page);
  await page.getByRole("button", { name: "Coleção" }).click();
  await expect(page.getByRole("option", { name: /Tornadus/ })).toHaveCount(caught ? 1 : 0);
  console.log("Tornadus na coleção:", caught);
  expect(errors).toEqual([]);
});

for (const [name, chapter, reward, photoName] of [
  ["Cripta das Marés", "Sino da Maré ×1", "tide", "cripta"],
  ["Caverna da Brasa", "Couro de Basalto ×1", "ember", "brasa"],
  ["Santuário dos Ventos", "Lente de Mira ×1", "wind", "ventos"],
  ["Câmara do Horizonte", "Insígnia do Horizonte ×1", "horizon", "horizonte"],
])
  test(`C08 — ${name}: jogada inteira no navegador, com recompensa única e recarga`, async ({ page }) => {
    test.setTimeout(700000 * slow);
    const errors = attachErrorCollector(page);
    await importSave(page, { campaignFlags: [...marks, "echo_cleared", "wind_cleared"], ...kit });
    await conquer(page, name, async () => {
      await page.getByRole("button", { name: new RegExp(name) }).first().click();
      await depart(page);
      await expect(page.locator(`canvas[data-world-ready="${reward}"]`)).toBeVisible();
    });
    await expect(page.getByText(new RegExp(`Incursão concluída: ${name}.*${chapter}`))).toBeVisible();
    await photo(page, `${photoName}-resultado`);
    await page.reload();
    await page.getByRole("button", { name: "Iniciar expedição" }).click();
    await page.getByRole("button", { name: new RegExp(name) }).first().click();
    await expect(page.getByText(new RegExp(`${name} · concluída 1×`))).toBeVisible();
    expect(errors).toEqual([]);
  });

test("C05 — decidir a evolução: guardar o direito, evoluir na hora escolhida e fixar o caminho na base", async ({ page }) => {
  test.setTimeout(400000 * slow);
  const errors = attachErrorCollector(page);
  // Charcadet tem dois caminhos reais no elenco.
  await importSave(page, { collection: [906, 935], team: [906, 935], credits: 100, ...kit, trained: [] });
  await page.getByLabel("Decidir cada evolução").check();
  // Enquanto se decide, a luta continua: o ritmo tranquilo dá tempo de ler.
  await page.getByLabel("Ritmo tranquilo").check();
  // Sem fim: a saída não termina antes de a equipe subir de nível.
  await page.getByRole("button", { name: "Sem fim" }).click();
  await depart(page);
  // A janela de melhoria pausa a luta e vem primeiro; responde-se a ela como sempre.
  const settle = async () => {
    if (await page.getByRole("heading", { name: "Escolha uma melhoria" }).isVisible()) await page.keyboard.press("Digit1");
  };
  const owed = (s: DebugState) => s.actors.filter((a) => a.team === "party").every((a) => a.owed);
  const s = await play(page, { until: owed, limitMs: 240000 * slow });
  expect(s && owed(s), "a equipe chegou ao nível 3 sem evoluir sozinha").toBe(true);
  await settle();
  const card = page.getByRole("group", { name: "Evolução disponível" });
  await expect(card.getByRole("button", { name: /Floragato/ })).toBeVisible();
  await expect(card.getByRole("button", { name: /Armarouge/ })).toBeVisible();
  await photo(page, "evolucao-escolha");
  await settle();
  await card.getByRole("button", { name: "Adiar" }).click();
  await expect(card).toHaveCount(0);
  await settle();
  await page.getByRole("button", { name: /Evolução guardada/ }).click();
  await expect.poll(async () => {
    await settle();
    await card.getByRole("button", { name: /Ceruledge/ }).click({ timeout: 1500 }).catch(() => undefined);
    return (await getDebugState(page))!.actors.some((a) => a.species === 937);
  }, { timeout: 10000 * slow }).toBe(true);
  expect((await getDebugState(page))!.actors.some((a) => a.team === "party" && a.species === 906)).toBe(true);
  // A tecla também evolui; se um golpe estava saindo no instante, ela pede de novo, como faria uma pessoa.
  await expect.poll(async () => {
    await settle();
    await page.keyboard.press("KeyG");
    return (await getDebugState(page))!.actors.some((a) => a.species === 907);
  }, { timeout: 10000 * slow }).toBe(true);
  await settle();
  await abandon(page);
  await expect(page.getByLabel("Ritmo tranquilo")).toBeChecked();
  await page.getByRole("button", { name: "Coleção" }).click();
  await page.getByRole("option", { name: /Charcadet/ }).click();
  await page.getByRole("group", { name: "Caminho de Charcadet" }).getByRole("button", { name: /Ceruledge/ }).click();
  await page.getByRole("button", { name: /Treinar · 30 créditos/ }).click();
  await expect(page.getByText("Hoje sai como Ceruledge")).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.body.innerText.includes("Treinado"))).toBe(true);
  await page.waitForTimeout(400);
  await page.reload();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await expect(page.getByLabel("Decidir cada evolução")).toBeChecked();
  await page.getByRole("button", { name: "Coleção" }).click();
  await page.getByRole("option", { name: /Charcadet/ }).click();
  await expect(page.getByText("Hoje sai como Ceruledge")).toBeVisible();
  expect(errors).toEqual([]);
});

/** Anda pela rota do núcleo até um ponto do mapa. */
async function walkTo(page: Page, pick: (s: DebugState) => { x: number; z: number }, near = 1.6) {
  const held = new Set<string>();
  for (let i = 0; i < 700; i++) {
    const s = (await getDebugState(page))!,
      me = s.actors.filter((a) => a.team === "party")[s.active],
      goal = pick(s);
    if (Math.hypot(me.x - goal.x, me.z - goal.z) < near) break;
    const to = await waypoint(page, goal),
      want = new Set<string>();
    if (to.x - me.x > 0.35) want.add("KeyD");
    if (to.x - me.x < -0.35) want.add("KeyA");
    if (to.z - me.z > 0.35) want.add("KeyS");
    if (to.z - me.z < -0.35) want.add("KeyW");
    for (const k of ["KeyW", "KeyA", "KeyS", "KeyD"]) {
      if (want.has(k) && !held.has(k)) { await page.keyboard.down(k); held.add(k); }
      if (!want.has(k) && held.has(k)) { await page.keyboard.up(k); held.delete(k); }
    }
    await page.waitForTimeout(50);
  }
  for (const k of held) await page.keyboard.up(k);
}
const poi = (id: string) => (s: DebugState) => s.world.pois!.find((p) => p.id === id)!;

test("C09/C10 — entrar no posto, comprar e equipar uma peça, zarpar pelo cais e sentir o efeito em campo", async ({ page }) => {
  test.setTimeout(400000 * slow);
  const errors = attachErrorCollector(page);
  await importSave(page, { credits: 100, campaignFlags: marks });
  await page.getByRole("button", { name: /Base Âmbar \(Segura\)/ }).click();
  await depart(page);
  await walkTo(page, poi("supply-in"));
  await expect(page.getByText("Atravessar a porta")).toBeVisible();
  await page.keyboard.press("KeyF");
  await expect(page.getByText("Posto de Suprimentos")).toBeVisible();
  await walkTo(page, poi("supply"));
  await photo(page, "interior-posto");
  await page.keyboard.press("KeyF");
  const shop = page.getByRole("dialog", { name: "Posto de Suprimentos" });
  await shop.getByRole("button", { name: "Equipamento" }).click();
  await shop.getByRole("option", { name: /Talismã de Pedra/ }).click();
  await shop.getByRole("button", { name: /Comprar Talismã de Pedra/ }).click();
  await expect(shop.getByText("Créditos disponíveis: 30")).toBeVisible();
  await page.keyboard.press("Escape");
  await walkTo(page, poi("supply-out"));
  await page.keyboard.press("KeyF");
  await expect.poll(async () => (await getDebugState(page))!.actors[0].z, { timeout: 8000 * slow }).toBeGreaterThan(-20);
  await abandon(page);
  await page.getByRole("button", { name: "Coleção" }).click();
  await page.getByRole("region", { name: "Equipamento de Sprigatito" }).getByRole("button", { name: "Equipar" }).click();
  await expect(page.getByRole("button", { name: "Retirar" })).toBeVisible();
  await photo(page, "colecao-equipamento");
  await page.waitForTimeout(400);
  await page.reload();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("button", { name: /Base Âmbar \(Segura\)/ }).click();
  await depart(page);
  await walkTo(page, poi("dock"));
  await page.keyboard.press("KeyF");
  const ferry = page.getByRole("dialog", { name: "Cais da Base" });
  await expect(ferry.getByRole("button", { name: /Câmara do Horizonte/ })).toBeDisabled();
  await photo(page, "cais");
  await ferry.getByRole("button", { name: /Porto das Marés/ }).click();
  await expect(page.locator('canvas[data-world-ready="coast"]')).toBeVisible({ timeout: 60000 * slow });
  await expect.poll(async () => (await getDebugState(page))!.world.seed, { timeout: 8000 * slow }).toBe(23456);
  const s = (await getDebugState(page))!;
  expect(s.actors.filter((a) => a.team === "party").map((a) => [a.gear, a.maxHp])).toEqual([["stone_charm", 120], [undefined, 100], [undefined, 100]]);
  await abandon(page);
  await page.getByRole("button", { name: "Coleção" }).click();
  await page.getByRole("button", { name: "Retirar" }).click();
  await expect(page.getByRole("region", { name: "Equipamento de Sprigatito" }).getByRole("button", { name: "Equipar" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("resultado: Espaço apertado na hora do fim não pula o relatório; Enter avança", async ({ page }) => {
  test.setTimeout(60000 * slow);
  await importSave(page, {});
  await depart(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Abandonar e ver resultado" }).click();
  const title = page.getByRole("heading", { name: "Expedição encerrada" });
  await expect(title).toBeFocused();
  for (let i = 0; i < 4; i++) await page.keyboard.press("Space");
  await expect(title).toBeVisible();
  await page.waitForTimeout(900);
  await page.keyboard.press("Enter");
  await expect(page.locator(".prepFooter .primary")).toBeVisible();
});

test("C11 — controle no padrão do navegador anda, pausa e navega; teclado sozinho chega ao jogo", async ({ page }) => {
  test.setTimeout(120000 * slow);
  const errors = attachErrorCollector(page);
  // Controle simulado na própria API do navegador: prova o mapeamento, não um aparelho físico.
  await page.addInitScript(() => {
    const pad = { id: "Controle de teste", index: 0, timestamp: 0, connected: true, mapping: "standard", axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    navigator.getGamepads = () => [pad] as unknown as Gamepad[];
  });
  const tap = async (i: number) => {
    await page.evaluate((n) => { (window as never as { __pad: { buttons: { pressed: boolean }[] } }).__pad.buttons[n].pressed = true; }, i);
    await page.waitForTimeout(250 * Math.min(slow, 3));
    await page.evaluate((n) => { (window as never as { __pad: { buttons: { pressed: boolean }[] } }).__pad.buttons[n].pressed = false; }, i);
    await page.waitForTimeout(250 * Math.min(slow, 3));
  };
  await importSave(page, {});
  await page.locator(".prepFooter .primary").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Barra de ações")).toBeVisible();
  const z = (await getDebugState(page))!.actors[0].z;
  await page.evaluate(() => { (window as never as { __pad: { axes: number[] } }).__pad.axes[1] = -1; });
  await expect.poll(async () => (await getDebugState(page))!.actors[0].z, { timeout: 8000 * slow }).toBeLessThan(z - 1.5);
  await page.evaluate(() => { (window as never as { __pad: { axes: number[] } }).__pad.axes[1] = 0; });
  await tap(9);
  await expect(page.getByRole("dialog", { name: "Pausa" })).toBeVisible();
  await tap(13);
  await tap(0);
  await expect(page.getByRole("dialog", { name: "Pausa" })).toHaveCount(0);
  expect(errors).toEqual([]);
});
