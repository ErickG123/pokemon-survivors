import { createHash, randomBytes } from "node:crypto";
import { ConflictError, UnauthorizedError } from "../../../shared/errors";
import { AuthRepository } from "../infrastructure/auth.repository";
import {
  constantTimeDummyCheck,
  hashPassword,
  verifyPassword,
} from "./password";

const sha256 = (value: string) =>
  createHash("sha256").update(value).digest("hex");

export class AuthService {
  constructor(private readonly repo = new AuthRepository()) {}

  async register(
    name: string,
    password: string,
  ): Promise<{ id: string; token: string }> {
    const secret = await hashPassword(password);
    try {
      const id = await this.repo.createUserWithProfile(name, secret);
      const token = await this.issueSession(id);
      return { id, token };
    } catch (err) {
      if ((err as { code?: string }).code === "23505") {
        throw new ConflictError("Nome indisponível");
      }
      throw err;
    }
  }

  async login(
    name: string,
    password: string,
  ): Promise<{ id: string; token: string }> {
    const user = await this.repo.findUserByName(name);
    if (!user) {
      await constantTimeDummyCheck(password);
      throw new UnauthorizedError("Credenciais inválidas");
    }
    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError("Credenciais inválidas");
    }
    const token = await this.issueSession(user.id);
    return { id: user.id, token };
  }

  async issueSession(userId: string): Promise<string> {
    const token = randomBytes(32).toString("hex");
    await this.repo.createSession(sha256(token), userId);
    return token;
  }

  async resolveSubject(token?: string): Promise<string | null> {
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
    return this.repo.findUserIdBySessionHash(sha256(token));
  }

  async logout(token?: string): Promise<void> {
    if (!token) return;
    await this.repo.deleteSessionByHash(sha256(token));
  }
}
