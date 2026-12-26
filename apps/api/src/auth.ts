import {
  randomBytes,
  scrypt as derive,
  timingSafeEqual,
  createHash,
  randomUUID,
} from "node:crypto";
import { pool } from "./db";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
function key(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    derive(password, salt, 64, (e, k) => (e ? reject(e) : resolve(k))),
  );
}
export async function passwordHash(password: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + (await key(password, salt)).toString("hex");
}
export async function verify(password: string, stored: string) {
  const [salt, hex] = stored.split(":");
  if (!salt || !hex) return false;
  const a = await key(password, salt),
    b = Buffer.from(hex, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
export async function register(name: string, password: string) {
  const id = randomUUID(),
    secret = await passwordHash(password);
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await c.query("INSERT INTO users(id,name,password_hash) VALUES($1,$2,$3)", [
      id,
      name,
      secret,
    ]);
    await c.query("INSERT INTO profiles(user_id) VALUES($1)", [id]);
    await c.query("COMMIT");
    return id;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
export async function login(name: string, password: string) {
  const r = await pool.query(
    "SELECT id,password_hash FROM users WHERE name=$1",
    [name],
  );
  if (!r.rows[0]) {
    await key(password, "00000000000000000000000000000000");
    return null;
  }
  return (await verify(password, r.rows[0].password_hash))
    ? (r.rows[0].id as string)
    : null;
}
export async function session(id: string) {
  const token = randomBytes(32).toString("hex");
  await pool.query(
    "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '7 days')",
    [hash(token), id],
  );
  return token;
}
export async function subject(token?: string) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const r = await pool.query(
    "SELECT user_id FROM sessions WHERE token_hash=$1 AND expires_at>now()",
    [hash(token)],
  );
  return (r.rows[0]?.user_id as string) || null;
}
export async function revoke(token?: string) {
  if (token)
    await pool.query("DELETE FROM sessions WHERE token_hash=$1", [hash(token)]);
}
