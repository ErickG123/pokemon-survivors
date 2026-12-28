import { describe, it, expect, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { buildApp } from "../apps/api/src/app";
import { pool } from "../apps/api/src/infrastructure/database/pool";
import { ProgressRepository } from "../apps/api/src/modules/players/infrastructure/progress.repository";
import { ExpeditionsRepository } from "../apps/api/src/modules/expeditions/infrastructure/expeditions.repository";

const app = await buildApp();
const expeditionsRepo = new ExpeditionsRepository();
const progressRepo = new ProgressRepository();
const name = "qa_" + randomUUID().slice(0, 12);
const origin = "http://127.0.0.1:5173";
let user = "";

describe("API e PostgreSQL real", () => {
  it("expõe health, ready, openapi, catálogo e desafio diário", async () => {
    const health = await app.inject({ url: "/health" });
    expect(health.statusCode).toBe(200);
    expect(health.json()).toEqual({ ok: true, version: 1 });

    const ready = await app.inject({ url: "/ready" });
    expect(ready.statusCode).toBe(200);
    expect(ready.json()).toEqual({ ready: true });

    const openapi = await app.inject({ url: "/openapi.json" });
    expect(openapi.statusCode).toBe(200);
    expect(openapi.json().info.title).toBe("Expeditions API");

    const catalog = await app.inject({ url: "/v1/catalog" });
    expect(catalog.statusCode).toBe(200);
    expect(catalog.json().starters).toEqual([906, 909, 912]);

    const daily = await app.inject({ url: "/v1/daily" });
    expect(daily.statusCode).toBe(200);
    expect(daily.json().contract).toBe("research");
  });

  it("valida origem, autenticação, salas e ledger concorrente idempotente", async () => {
    const bad = await app.inject({
      method: "POST",
      url: "/v1/register",
      payload: { name, password: "test-password-12345" },
    });
    expect(bad.statusCode).toBe(403);

    const reg = await app.inject({
      method: "POST",
      url: "/v1/register",
      headers: { origin },
      payload: { name, password: "test-password-12345" },
    });
    expect(reg.statusCode).toBe(200);
    user = reg.json().id;
    const cookie = (reg.headers["set-cookie"] as string).split(";")[0];

    const profile = await app.inject({
      url: "/v1/profile",
      headers: { cookie },
    });
    expect(profile.statusCode).toBe(200);
    expect(profile.json().name).toBe(name);

    // Room lifecycle via HTTP
    const unauthRoom = await app.inject({
      method: "POST",
      url: "/v1/rooms",
      headers: { origin },
      payload: { species: 906, public: true },
    });
    expect(unauthRoom.statusCode).toBe(401);

    const createdRoom = await app.inject({
      method: "POST",
      url: "/v1/rooms",
      headers: { origin, cookie },
      payload: { species: 906, public: true },
    });
    expect(createdRoom.statusCode).toBe(200);
    const code = createdRoom.json().code;

    const list = await app.inject({ url: "/v1/rooms" });
    expect(
      list.json().rooms.some((r: { code: string }) => r.code === code),
    ).toBe(true);

    const left = await app.inject({
      method: "POST",
      url: `/v1/rooms/${code}/leave`,
      headers: { origin, cookie },
    });
    expect(left.statusCode).toBe(200);

    // Recompensa concorrente idempotente + missão
    const result = {
      id: randomUUID(),
      seed: 12345,
      contract: "research",
      missionId: "m1-base-sinal",
      captured: [930],
      team: [906],
      outcome: "success" as const,
      credits: 20,
      research: 40,
      damage: 50,
      defeated: 2,
      ticks: 60,
    };
    const gains = await Promise.all(Array.from({ length: 4 }, () => expeditionsRepo.settleRun(user, result, { field_kit: 1 })));
    expect(gains.filter(Boolean)).toHaveLength(1);
    const read = async () => (await app.inject({ url: "/v1/profile", headers: { cookie } })).json();
    expect(await read()).toMatchObject({
      credits: 45, research: 70, campaignFlags: ["ch1_cleared"], completedMissions: ["m1-base-sinal"], collection: [906, 909, 912, 930],
      inventory: { field_kit: 1 }, rosterMeta: { 906: { permanentXp: 40, level: 2 } },
    });
    // Missão de outro mapa, mesmo gravada no resultado, não conta.
    await expeditionsRepo.settleRun(user, { ...result, id: randomUUID(), missionId: "m2-bosque-copas" });
    expect((await read()).campaignFlags).toEqual(["ch1_cleared"]);

    // Ações do perfil: mesmo pedido repetido em paralelo cobra uma vez; pedidos concorrentes não furam o saldo.
    const act = (action: unknown, op: string = randomUUID()) =>
      app.inject({ method: "POST", url: "/v1/profile/actions", headers: { origin, cookie }, payload: { op, action } });
    const before = await read(),
      op = randomUUID();
    const same = await Promise.all([1, 2, 3].map(() => act({ type: "buy", item: "field_kit" }, op)));
    expect(same.map((r) => r.statusCode)).toEqual([200, 200, 200]);
    expect(await read()).toMatchObject({ credits: before.credits - 25, inventory: { field_kit: 2 } });
    const rush = await Promise.all(Array.from({ length: 5 }, () => act({ type: "buy", item: "capture_orb_plus" })));
    expect(rush.filter((r) => r.statusCode === 200)).toHaveLength(Math.floor((before.credits - 25) / 15));
    expect(rush.find((r) => r.statusCode === 400)?.json().error).toBe("Créditos insuficientes");
    for (const bad of [{ type: "buy", item: "field_kit", quantity: -3 }, { type: "carry", item: "field_kit", quantity: 50 }, { type: "equip", species: 906, move: "garra-verde" }, { type: "grant", item: "x" }])
      expect((await act(bad)).statusCode).toBe(400);
    expect((await act({ type: "carry", item: "field_kit", quantity: 2 })).statusCode).toBe(200);

    // Compra e venda disputadas: ninguém vende o que já saiu, e o resgate paga uma vez.
    const stock = await read(),
      sales = await Promise.all(Array.from({ length: 4 }, () => act({ type: "sell", item: "field_kit", quantity: 2 })));
    expect(sales.filter((r) => r.statusCode === 200)).toHaveLength(1);
    expect((await read()).credits).toBe(stock.credits + 24);
    const claims = await Promise.all(Array.from({ length: 4 }, () => act({ type: "claim", achievement: "first_expedition" })));
    expect(claims.filter((r) => r.statusCode === 200)).toHaveLength(1);
    expect((await read()).credits).toBe(stock.credits + 34);
    expect((await act({ type: "buy", item: "sitrus_berry", quantity: 1 })).statusCode).toBe(200);
    expect((await act({ type: "buy", item: "lum_berry" })).json().error).toContain("Capítulo 2");
    expect((await read()).dex[930]).toMatchObject({ caught: 2, registered: true });
    expect((await act({ type: "buy", item: "field_kit", quantity: 1 })).statusCode).toBe((await read()).inventory.field_kit ? 200 : 400);
    await pool.query("UPDATE profiles SET progress=jsonb_set(progress,'{inventory}','{\"field_kit\":2}') WHERE user_id=$1", [user]);

    // Partida em grupo: debita uma vez por sessão e devolve só o que não foi concluído.
    const run = randomUUID();
    await Promise.all([1, 2, 3].map(() => progressRepo.departAll(run, [user], "expedition")));
    expect((await read()).inventory.field_kit).toBeUndefined();
    await Promise.all([1, 2].map(() => progressRepo.refundRun(run)));
    expect((await read()).inventory.field_kit).toBe(2);
    const done = randomUUID();
    await progressRepo.departAll(done, [user], "expedition");
    await expeditionsRepo.settleRun(user, { ...result, id: done, outcome: "defeat" });
    await progressRepo.refundRun(done);
    expect((await read()).inventory.field_kit).toBeUndefined();

    await app.inject({
      method: "POST",
      url: "/v1/logout",
      headers: { origin, cookie },
    });
    expect(
      (
        await app.inject({
          url: "/v1/profile",
          headers: { cookie },
        })
      ).statusCode,
    ).toBe(401);
  });
});

afterAll(async () => {
  if (user) {
    await pool.query("DELETE FROM verified_runs WHERE user_id=$1", [user]);
    await pool.query("DELETE FROM users WHERE id=$1", [user]);
  }
  await app.close();
});
