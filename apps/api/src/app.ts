import Fastify from "fastify";
import cookie from "@fastify/cookie";
import rateLimit from "@fastify/rate-limit";
import websocket from "@fastify/websocket";
import swagger from "@fastify/swagger";
import { pool } from "./db";
import { register, login, session, subject, revoke } from "./auth";
import {
  createRoom,
  joinRoom,
  readyRoom,
  leaveRoom,
  listRooms,
  startRoom,
  connect,
  cleanup,
  shutdown,
} from "./rooms";
const object = (
  properties: Record<string, unknown>,
  required = Object.keys(properties),
) => ({ type: "object", properties, required, additionalProperties: false });
const credentials = object({
  name: {
    type: "string",
    minLength: 3,
    maxLength: 24,
    pattern: "^[a-zA-Z0-9_-]+$",
  },
  password: { type: "string", minLength: 10, maxLength: 128 },
});
const codeSchema = { type: "string", pattern: "^[A-F0-9]{10}$" };
const speciesSchema = { type: "integer", enum: [906, 909, 912] };
export async function buildApp() {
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
  await app.register(swagger, {
    openapi: { info: { title: "Expeditions API", version: "1.0.0" } },
  });
  await app.register(cookie);
  await app.register(rateLimit, { max: 120, timeWindow: "1 minute" });
  await app.register(websocket, { options: { maxPayload: 4096 } });
  const origins = new Set(
    (
      process.env.ALLOWED_ORIGINS ||
      "http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:3174"
    ).split(","),
  );
  app.addHook("onRequest", async (req, reply) => {
    if (
      ["POST", "PUT", "DELETE", "PATCH"].includes(req.method) ||
      req.headers.upgrade?.toLowerCase() === "websocket"
    ) {
      const origin = req.headers.origin;
      if (!origin || !origins.has(origin))
        return reply.code(403).send({ error: "Origem não permitida" });
    }
  });
  const auth = async (token?: string) => subject(token);
  const setCookie = (reply: import("fastify").FastifyReply, token: string) =>
    reply.setCookie("exp_session", token, {
      path: "/",
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: 604800,
    });
  app.get("/openapi.json", { schema: { hide: true } }, async () =>
    app.swagger(),
  );
  app.get("/health", async () => ({ ok: true, version: 1 }));
  app.get("/ready", async (_req, reply) => {
    try {
      await pool.query("SELECT 1 FROM profiles LIMIT 1");
      return { ready: true };
    } catch {
      return reply.code(503).send({ ready: false });
    }
  });
  app.post<{ Body: { name: string; password: string } }>(
    "/v1/register",
    {
      schema: { body: credentials },
      config: { rateLimit: { max: 8, timeWindow: "1 minute" } },
    },
    async (req, reply) => {
      try {
        const id = await register(req.body.name, req.body.password);
        setCookie(reply, await session(id));
        return { id };
      } catch (e) {
        if ((e as { code?: string }).code === "23505")
          return reply.code(409).send({ error: "Nome indisponível" });
        throw e;
      }
    },
  );
  app.post<{ Body: { name: string; password: string } }>(
    "/v1/login",
    {
      schema: { body: credentials },
      config: { rateLimit: { max: 8, timeWindow: "1 minute" } },
    },
    async (req, reply) => {
      const id = await login(req.body.name, req.body.password);
      if (!id) return reply.code(401).send({ error: "Credenciais inválidas" });
      setCookie(reply, await session(id));
      return { id };
    },
  );
  app.post("/v1/logout", async (req, reply) => {
    await revoke(req.cookies.exp_session);
    reply.clearCookie("exp_session", { path: "/" });
    return { ok: true };
  });
  app.get("/v1/profile", async (req, reply) => {
    const id = await auth(req.cookies.exp_session);
    if (!id) return reply.code(401).send({ error: "Autenticação necessária" });
    const r = await pool.query(
      "SELECT u.id,u.name,u.public_ranking,p.credits,p.research FROM profiles p JOIN users u ON u.id=p.user_id WHERE p.user_id=$1",
      [id],
    );
    const history = await pool.query(
      "SELECT run_id,outcome,score,created_at FROM verified_runs WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50",
      [id],
    );
    return { ...r.rows[0], history: history.rows };
  });
  app.get("/v1/catalog", async () => ({
    version: 1,
    starters: [906, 909, 912],
  }));
  app.get("/v1/rankings", async () => {
    const r = await pool.query(
      "SELECT u.name,v.score,v.created_at FROM verified_runs v JOIN users u ON u.id=v.user_id WHERE v.outcome='success' AND v.content_version=1 AND u.public_ranking=true AND v.challenge_date IS NULL ORDER BY v.score DESC,v.created_at ASC LIMIT 50",
    );
    return { entries: r.rows };
  });
  app.post<{ Body: { enabled: boolean } }>(
    "/v1/ranking-opt-in",
    { schema: { body: object({ enabled: { type: "boolean" } }) } },
    async (req, reply) => {
      const id = await subject(req.cookies.exp_session);
      if (!id)
        return reply.code(401).send({ error: "Autenticação necessária" });
      await pool.query("UPDATE users SET public_ranking=$1 WHERE id=$2", [
        req.body.enabled,
        id,
      ]);
      return { ok: true };
    },
  );
  app.get("/v1/daily-ranking", async () => {
    const r = await pool.query(
      "SELECT u.name,v.score,v.created_at FROM verified_runs v JOIN users u ON u.id=v.user_id WHERE v.outcome='success' AND u.public_ranking=true AND v.content_version=1 AND v.challenge_date=$1 ORDER BY v.score DESC,v.created_at ASC LIMIT 50",
      [new Date().toISOString().slice(0, 10)],
    );
    return { entries: r.rows };
  });
  app.get("/v1/daily", async () => ({
    version: 1,
    date: new Date().toISOString().slice(0, 10),
    seed: Number(new Date().toISOString().slice(0, 10).replaceAll("-", "")),
    contract: "research",
  }));
  const withUser = async (
    token: string | undefined,
    reply: import("fastify").FastifyReply,
  ) => {
    const id = await auth(token);
    if (!id) reply.code(401).send({ error: "Autenticação necessária" });
    return id;
  };
  const guarded = async (
    fn: () => unknown,
    reply: import("fastify").FastifyReply,
  ) => {
    try {
      return fn();
    } catch (e) {
      return reply.code(400).send({ error: (e as Error).message });
    }
  };
  app.get("/v1/rooms", async () => ({ rooms: listRooms() }));
  app.post<{ Body: { species: number; public: boolean; daily?: boolean } }>(
    "/v1/rooms",
    {
      schema: {
        body: object(
          {
            species: speciesSchema,
            public: { type: "boolean" },
            daily: { type: "boolean" },
          },
          ["species", "public"],
        ),
      },
    },
    async (req, reply) => {
      const id = await withUser(req.cookies.exp_session, reply);
      if (!id) return;
      return guarded(
        () => createRoom(id, req.body.species, req.body.public, req.body.daily),
        reply,
      );
    },
  );
  app.post<{ Params: { code: string }; Body: { species: number } }>(
    "/v1/rooms/:code/join",
    {
      schema: {
        params: object({ code: codeSchema }),
        body: object({ species: speciesSchema }),
      },
    },
    async (req, reply) => {
      const id = await withUser(req.cookies.exp_session, reply);
      if (!id) return;
      return guarded(
        () => joinRoom(req.params.code, id, req.body.species),
        reply,
      );
    },
  );
  app.post<{ Params: { code: string }; Body: { ready: boolean } }>(
    "/v1/rooms/:code/ready",
    {
      schema: {
        params: object({ code: codeSchema }),
        body: object({ ready: { type: "boolean" } }),
      },
    },
    async (req, reply) => {
      const id = await withUser(req.cookies.exp_session, reply);
      if (!id) return;
      return guarded(
        () => readyRoom(req.params.code, id, req.body.ready),
        reply,
      );
    },
  );
  for (const action of ["start", "leave"] as const)
    app.post<{ Params: { code: string } }>(
      "/v1/rooms/:code/" + action,
      { schema: { params: object({ code: codeSchema }) } },
      async (req, reply) => {
        const id = await withUser(req.cookies.exp_session, reply);
        if (!id) return;
        return guarded(
          () =>
            action === "start"
              ? startRoom(req.params.code, id)
              : leaveRoom(req.params.code, id),
          reply,
        );
      },
    );
  app.get<{ Params: { code: string } }>(
    "/v1/rooms/:code/socket",
    { websocket: true, schema: { params: object({ code: codeSchema }) } },
    async (socket, req) => {
      try {
        const id = await subject(req.cookies.exp_session);
        if (!id) throw Error();
        connect(req.params.code, id, socket);
      } catch {
        socket.close(1008, "Acesso negado");
      }
    },
  );
  const gc = setInterval(cleanup, 30000);
  gc.unref();
  app.addHook("onClose", async () => {
    clearInterval(gc);
    shutdown();
    await pool.end();
  });
  return app;
}
