import type { FastifyPluginAsync, FastifyReply } from "fastify";
import type { ApiConfig } from "../../../config/env";
import { credentialsSchema, jsonObject } from "../../../shared/schemas";
import type { AuthService } from "../application/auth.service";

export function authRoutes(
  authService: AuthService,
  config: ApiConfig,
): FastifyPluginAsync {
  const setCookie = (reply: FastifyReply, token: string) =>
    reply.setCookie("exp_session", token, {
      path: "/",
      httpOnly: true,
      sameSite: "strict",
      secure: config.isProduction,
      maxAge: 604800,
    });

  return async (app) => {
    app.post<{ Body: { name: string; password: string } }>(
      "/v1/register",
      {
        schema: {
          tags: ["auth"],
          body: credentialsSchema,
          response: { 200: jsonObject({ id: { type: "string" } }) },
        },
        config: { rateLimit: { max: 8, timeWindow: "1 minute" } },
      },
      async (req, reply) => {
        const { id, token } = await authService.register(
          req.body.name,
          req.body.password,
        );
        setCookie(reply, token);
        return { id };
      },
    );

    app.post<{ Body: { name: string; password: string } }>(
      "/v1/login",
      {
        schema: {
          tags: ["auth"],
          body: credentialsSchema,
          response: { 200: jsonObject({ id: { type: "string" } }) },
        },
        config: { rateLimit: { max: 8, timeWindow: "1 minute" } },
      },
      async (req, reply) => {
        const { id, token } = await authService.login(
          req.body.name,
          req.body.password,
        );
        setCookie(reply, token);
        return { id };
      },
    );

    app.post(
      "/v1/logout",
      {
        schema: {
          tags: ["auth"],
          response: { 200: jsonObject({ ok: { type: "boolean" } }) },
        },
      },
      async (req, reply) => {
        await authService.logout(req.cookies.exp_session);
        reply.clearCookie("exp_session", { path: "/" });
        return { ok: true };
      },
    );
  };
}
