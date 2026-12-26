import { describe, it, expect, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { buildApp } from "../apps/api/src/app";
import { pool } from "../apps/api/src/infrastructure/database/pool";
import { ExpeditionsRepository } from "../apps/api/src/modules/expeditions/infrastructure/expeditions.repository";

const app = await buildApp();
const expeditionsRepo = new ExpeditionsRepository();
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

    // Concurrent reward idempotency + campaign mission flag
    const result = {
      outcome: "success",
      credits: 20,
      research: 4,
      damage: 50,
      defeated: 2,
      ticks: 60,
    };
    const runId = randomUUID();
    await Promise.all(
      Array.from({ length: 4 }, () =>
        expeditionsRepo.awardRunRewards(
          runId,
          user,
          12345,
          result,
          undefined,
          "m1-base-sinal",
        ),
      ),
    );
    const balance = await pool.query(
      "SELECT credits,research,campaign_flags,completed_missions FROM profiles WHERE user_id=$1",
      [user],
    );
    expect(balance.rows[0].credits).toBe(20 + 25);
    expect(balance.rows[0].research).toBe(4 + 30);
    expect(balance.rows[0].campaign_flags).toEqual(["ch1_cleared"]);
    expect(balance.rows[0].completed_missions).toEqual(["m1-base-sinal"]);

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
