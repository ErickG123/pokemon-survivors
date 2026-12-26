import { randomBytes, scrypt as derive, timingSafeEqual } from "node:crypto";

function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    derive(password, salt, 64, (err, derived) =>
      err ? reject(err) : resolve(derived),
    ),
  );
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await deriveKey(password, salt)).toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [salt, hex] = stored.split(":");
  if (!salt || !hex) return false;
  const candidate = await deriveKey(password, salt);
  const expected = Buffer.from(hex, "hex");
  return (
    candidate.length === expected.length && timingSafeEqual(candidate, expected)
  );
}

export async function constantTimeDummyCheck(password: string): Promise<void> {
  await deriveKey(password, "00000000000000000000000000000000");
}
