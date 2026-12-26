import { describe, it, expect, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { buildApp } from "../apps/api/src/app";
import { pool, award } from "../apps/api/src/db";
const app = await buildApp();
const name = "qa_" + randomUUID().slice(0, 12),
  origin = "http://127.0.0.1:5173";
let user = "";
describe("API e PostgreSQL real", () => {
  it("valida origem, autenticação e ledger concorrente", async () => {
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
    const cookie = reg.headers["set-cookie"] as string;
    const profile = await app.inject({
      url: "/v1/profile",
      headers: { cookie: cookie.split(";")[0] },
    });
    expect(profile.json().name).toBe(name);
    const result = {
      outcome: "success",
      credits: 20,
      research: 4,
      damage: 50,
      defeated: 2,
      ticks: 60,
    };
    const id = randomUUID();
    await Promise.all(
      Array.from({ length: 4 }, () => award(id, user, 12345, result)),
    );
    const balance = await pool.query(
      "SELECT credits,research FROM profiles WHERE user_id=$1",
      [user],
    );
    expect(balance.rows[0]).toEqual({ credits: 20, research: 4 });
    await app.inject({
      method: "POST",
      url: "/v1/logout",
      headers: { origin, cookie: cookie.split(";")[0] },
    });
    expect(
      (
        await app.inject({
          url: "/v1/profile",
          headers: { cookie: cookie.split(";")[0] },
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
