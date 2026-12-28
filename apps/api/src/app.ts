import Fastify from "fastify";
import { loadConfig } from "./config/env";
import { pool } from "./infrastructure/database/pool";
import { registerSecurityPlugins } from "./plugins/security";
import { registerSwaggerPlugin } from "./plugins/swagger";
import { AuthService } from "./modules/auth/application/auth.service";
import { authRoutes } from "./modules/auth/presentation/auth.routes";
import { playersRoutes } from "./modules/players/presentation/players.routes";
import { rankingsRoutes } from "./modules/rankings/presentation/rankings.routes";
import { RoomService } from "./modules/multiplayer/application/room.service";
import { ProgressRepository } from "./modules/players/infrastructure/progress.repository";
import { multiplayerRoutes } from "./modules/multiplayer/presentation/multiplayer.routes";

export async function buildApp() {
  const config = loadConfig();
  const app = Fastify({
    logger: {
      redact: [
        "req.headers.cookie",
        "req.headers.authorization",
        "req.body.password",
        "res.headers.set-cookie",
      ],
    },
    bodyLimit: 16384,
    trustProxy: false,
  });

  await registerSwaggerPlugin(app);
  await registerSecurityPlugins(app, config);

  app.get("/health", { schema: { tags: ["system"] } }, async () => ({
    ok: true,
    version: 1,
  }));

  app.get("/ready", { schema: { tags: ["system"] } }, async (_req, reply) => {
    try {
      await pool.query("SELECT 1 FROM profiles LIMIT 1");
      return { ready: true };
    } catch {
      return reply.code(503).send({ ready: false });
    }
  });

  const authService = new AuthService();
  const roomService = new RoomService();

  await app.register(authRoutes(authService, config));
  await app.register(playersRoutes(authService));
  await app.register(rankingsRoutes());
  await app.register(multiplayerRoutes(authService, roomService));

  await new ProgressRepository()
    .refundOrphans()
    .catch((err) => app.log.warn({ err }, "Devolução de suprimentos pendentes adiada"));

  const gc = setInterval(() => roomService.cleanup(), 30_000);
  gc.unref();

  app.addHook("onClose", async () => {
    clearInterval(gc);
    await roomService.shutdown();
    await pool.end();
  });

  return app;
}
