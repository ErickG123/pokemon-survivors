import { randomUUID } from "node:crypto";
import { pool } from "../../../infrastructure/database/pool";

export class AuthRepository {
  async createUserWithProfile(
    name: string,
    passwordHash: string,
  ): Promise<string> {
    const id = randomUUID();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        "INSERT INTO users(id,name,password_hash) VALUES($1,$2,$3)",
        [id, name, passwordHash],
      );
      await client.query("INSERT INTO profiles(user_id) VALUES($1)", [id]);
      await client.query("COMMIT");
      return id;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async findUserByName(
    name: string,
  ): Promise<{ id: string; passwordHash: string } | null> {
    const res = await pool.query<{ id: string; password_hash: string }>(
      "SELECT id,password_hash FROM users WHERE name=$1",
      [name],
    );
    const row = res.rows[0];
    return row ? { id: row.id, passwordHash: row.password_hash } : null;
  }

  async createSession(tokenHash: string, userId: string): Promise<void> {
    await pool.query(
      "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '7 days')",
      [tokenHash, userId],
    );
  }

  async findUserIdBySessionHash(tokenHash: string): Promise<string | null> {
    const res = await pool.query<{ user_id: string }>(
      "SELECT user_id FROM sessions WHERE token_hash=$1 AND expires_at>now()",
      [tokenHash],
    );
    return res.rows[0]?.user_id || null;
  }

  async deleteSessionByHash(tokenHash: string): Promise<void> {
    await pool.query("DELETE FROM sessions WHERE token_hash=$1", [tokenHash]);
  }
}
