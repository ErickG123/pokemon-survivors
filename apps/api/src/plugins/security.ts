import type { FastifyInstance } from "fastify";
import cookie from "@fastify/cookie";
import rateLimit from "@fastify/rate-limit";
import websocket from "@fastify/websocket";
import type { ApiConfig } from "../config/env";
import { AppError, ForbiddenError } from "../shared/errors";

export async function registerSecurityPlugins(
  app: FastifyInstance,
  config: ApiConfig,
) {
  await app.register(cookie);
  await app.register(rateLimit, {
    max: config.rateLimitMax,
    timeWindow: config.rateLimitWindow,
  });
  await app.register(websocket, { options: { maxPayload: 4096 } });

  app.addHook("onRequest", async (req, reply) => {
    if (
      ["POST", "PUT", "DELETE", "PATCH"].includes(req.method) ||
      req.headers.upgrade?.toLowerCase() === "websocket"
    ) {
      const origin = req.headers.origin;
      if (!origin || !config.allowedOrigins.has(origin)) {
        const err = new ForbiddenError("Origem não permitida");
        return reply.code(err.statusCode).send({ error: err.message });
      }
    }
  });

  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof AppError) {
      return reply.code(err.statusCode).send({ error: err.message });
    }
    const fastifyErr = err as {
      statusCode?: number;
      validation?: unknown;
      message?: string;
    };
    if (fastifyErr.validation || fastifyErr.statusCode === 400) {
      return reply
        .code(400)
        .send({ error: fastifyErr.message || "Requisição inválida" });
    }
    if (fastifyErr.statusCode === 429) {
      return reply
        .code(429)
        .send({ error: "Muitas requisições; tente novamente em instantes" });
    }
    app.log.error(err);
    return reply.code(500).send({ error: "Erro interno do servidor" });
  });
}
