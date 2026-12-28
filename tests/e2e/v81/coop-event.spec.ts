import { randomUUID } from "node:crypto";
import { test, expect, type Browser } from "@playwright/test";
import { pool } from "../../../apps/api/src/infrastructure/database/pool";
import { attachErrorCollector, getDebugState, lightQuality, play, slow } from "../../drivers/game-driver";

test.afterAll(() => pool.end());

/** Contas de QA com o progresso anterior semeado no banco de teste. O evento inteiro é jogado por teclado e mouse. */
async function crew(browser: Browser, size: number, marks: string[], inventory: Record<string, number>) {
  const stamp = randomUUID().slice(0, 8);
  return Promise.all(
    Array.from({ length: size }, async (_, i) => {
      const context = await browser.newContext({ viewport: { width: 800, height: 600 } }),
        page = await context.newPage(),
        errors = attachErrorCollector(page),
        name = `ev_${stamp}_${i}`,
        wire = { drop: () => undefined as void };
      // Passagem transparente até o servidor real; só serve para cortar a conexão no meio da luta.
      await page.routeWebSocket(/\/socket$/, (ws) => {
        const server = ws.connectToServer();
        wire.drop = () => {
          void server.close();
          void ws.close();
        };
      });
      await lightQuality(page);
      await page.getByRole("button", { name: /Voltar à base/ }).click();
      await page.getByRole("button", { name: "Cooperação" }).click();
      await page.getByLabel("Nome").fill(name);
      await page.getByLabel("Senha").fill("qa-" + stamp + "-longa");
      await page.getByRole("button", { name: "Criar conta" }).click();
      await expect(page.getByText("Conta conectada")).toBeVisible();
      await pool.query(
        "UPDATE profiles SET campaign_flags=$2::jsonb, progress=progress || $3::jsonb WHERE user_id=(SELECT id FROM users WHERE name=$1)",
        [name, JSON.stringify(marks), JSON.stringify({ trained: [906, 909, 912], inventory, loadout: { oran_berry: 5, field_kit: 3, capture_orb_plus: 5 } })],
      );
      await page.reload();
      await page.locator('canvas[data-world-ready="forest"]').waitFor();
      await page.getByRole("button", { name: "Cooperação" }).click();
      await expect(page.getByText(name)).toBeVisible();
      return { context, page, errors, name, wire };
    }),
  );
}
const stock = { veil_essence: 9, star_shard: 3, oran_berry: 40, field_kit: 12, capture_orb_plus: 15 };
const marks = ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared", "ch5_cleared", "memorial_cleared", "veil_cleared", "echo_cleared"];

for (const [size, event, species, material] of [[2, "high-wind", 641, "star_shard"], [4, "shadow-vigil", 802, "veil_essence"]] as const)
  test(`C06 — ${event} em ${size} navegadores: lobby, chefe, queda e volta, uma captura no máximo, tudo salvo`, async ({ browser }) => {
    test.setTimeout(420000 * slow);
    const team = await crew(browser, size, marks, stock),
      [host, ...others] = team;
    const last = team[size - 1];
    let dropped = false;
    for (let tries = 1; ; tries++) {
      expect(tries, "tentativas do grupo").toBeLessThanOrEqual(3);
      await host.page.getByLabel("Evento especial").selectOption(event);
      await host.page.getByRole("button", { name: "Criar sala" }).click();
      const code = (await host.page.getByRole("heading", { name: /^Sala / }).innerText()).replace("Sala ", "").trim();
      for (const [i, c] of others.entries()) {
        await c.page.getByLabel("Sua espécie").selectOption(["909", "912", "906"][i]);
        await c.page.getByLabel("Código").fill(code);
        await c.page.getByRole("button", { name: "Entrar por código" }).click();
        await expect(c.page.getByText("Todos precisam ter aberto este encontro")).toBeVisible();
      }
      for (const c of team) await c.page.getByRole("button", { name: "Confirmar prontidão" }).click();
      await expect(host.page.getByRole("button", { name: "Iniciar sessão" })).toBeEnabled();
      await host.page.getByRole("button", { name: "Iniciar sessão" }).click();
      for (const c of team) await expect(c.page.getByLabel("Barra de ações")).toBeVisible({ timeout: 60000 * slow });
      await Promise.all(
        team.map(async (c) => {
          if (c === last) {
            // A conexão cai no meio do chefe e o jogo volta sozinho para a mesma luta.
            await play(c.page, { capture: true, limitMs: 300000 * slow, until: (s) => s.actors.some((a) => a.boss && a.hp > 0 && a.hp < a.maxHp * 0.85) });
            if (!dropped && !(await c.page.getByRole("heading", { name: /Extração concluída|Equipe derrotada/ }).isVisible())) {
              const cut = (await getDebugState(c.page))!.tick;
              c.wire.drop();
              await expect.poll(async () => (await getDebugState(c.page))!.tick, { timeout: 20000 * slow }).toBeGreaterThan(cut + 90);
              expect((await getDebugState(c.page))!.actors.filter((a) => a.boss).length).toBe(1);
              dropped = true;
            }
          }
          await play(c.page, { capture: true, limitMs: 300000 * slow });
        }),
      );
      await expect(host.page.getByRole("heading", { name: /Extração concluída|Equipe derrotada/ })).toBeVisible({ timeout: 30000 * slow });
      if (await host.page.getByRole("heading", { name: "Extração concluída" }).isVisible()) break;
      console.log(`${event} com ${size}: derrota na tentativa ${tries}`);
      for (const c of team) await c.page.getByRole("button", { name: /Voltar à base/ }).click();
    }
    expect(dropped, "a queda aconteceu durante o chefe").toBe(true);
    for (const c of team) await expect(c.page.getByRole("heading", { name: "Extração concluída" })).toBeVisible({ timeout: 30000 * slow });
    await host.page.screenshot({ path: `docs/qa/v8.1/evidence/evento-coop-${size}.jpg`, type: "jpeg", quality: 80 });
    const rows = await Promise.all(team.map(async (c) => (await pool.query("SELECT progress FROM profiles WHERE user_id=(SELECT id FROM users WHERE name=$1)", [c.name])).rows[0].progress));
    const captors = rows.filter((p) => p.collection.includes(species)).length;
    console.log(`${event} com ${size}: contida por ${captors}`);
    expect(captors).toBeLessThanOrEqual(1);
    rows.forEach((p, i) => {
      expect(p.clears[event]).toBe(1);
      expect(p.dex[species].seen).toBeGreaterThan(0);
      // Só o anfitrião pagou; o sorteio da saída pode devolver parte.
      if (i > 0) expect(p.inventory[material]).toBeGreaterThanOrEqual(stock[material]);
    });
    for (const c of team) await c.context.close();
    for (const c of team) expect(c.errors.filter((e) => !/WebSocket|ERR_|401/.test(e))).toEqual([]);
  });
