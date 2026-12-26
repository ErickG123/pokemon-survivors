import pg from "pg";
import { readFile, readdir } from "node:fs/promises";
export const pool = new pg.Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgres://postgres:expeditions_dev@127.0.0.1:55432/expeditions",
  max: 10,
  connectionTimeoutMillis: 5000,
});
export async function migrate() {
  const dir = new URL("../migrations/", import.meta.url),
    files = (await readdir(dir)).filter((n) => n.endsWith(".sql")).sort();
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await c.query("SELECT pg_advisory_xact_lock(845013)");
    await c.query(
      "CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY)",
    );
    for (const f of files) {
      if (
        (await c.query("SELECT 1 FROM schema_migrations WHERE name=$1", [f]))
          .rowCount
      )
        continue;
      await c.query(await readFile(new URL(f, dir), "utf8"));
      await c.query("INSERT INTO schema_migrations(name) VALUES($1)", [f]);
    }
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
export async function award(
  runId: string,
  userId: string,
  seed: number,
  result: {
    outcome: string;
    credits: number;
    research: number;
    damage: number;
    defeated: number;
    ticks: number;
  },
  challengeDate?: string,
) {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    const score =
      result.outcome === "success"
        ? Math.max(
            0,
            result.defeated * 100 +
              result.damage -
              Math.floor(result.ticks / 60),
          )
        : 0;
    const ins = await c.query(
      "INSERT INTO verified_runs(run_id,user_id,seed,content_version,outcome,score,result,challenge_date) VALUES($1,$2,$3,1,$4,$5,$6,$7) ON CONFLICT DO NOTHING RETURNING run_id",
      [
        runId,
        userId,
        seed,
        result.outcome,
        score,
        result,
        challengeDate || null,
      ],
    );
    if (ins.rowCount)
      await c.query(
        "UPDATE profiles SET credits=credits+$1,research=research+$2 WHERE user_id=$3",
        [result.credits, result.research, userId],
      );
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
