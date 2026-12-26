import type { FastifyPluginAsync } from "fastify";
import { UnauthorizedError } from "../../../shared/errors";
import { jsonObject } from "../../../shared/schemas";
import type { AuthService } from "../../auth/application/auth.service";
import { PlayersRepository } from "../infrastructure/players.repository";

export function playersRoutes(
  authService: AuthService,
  repo = new PlayersRepository(),
): FastifyPluginAsync {
  return async (app) => {
    app.get("/v1/profile", { schema: { tags: ["players"] } }, async (req) => {
      const id = await authService.resolveSubject(req.cookies.exp_session);
      if (!id) throw new UnauthorizedError();
      return repo.getProfileWithHistory(id);
    });

    app.get("/v1/catalog", { schema: { tags: ["players"] } }, async () => ({
      version: 1,
      starters: [906, 909, 912],
    }));

    app.post<{ Body: { enabled: boolean } }>(
      "/v1/ranking-opt-in",
      {
        schema: {
          tags: ["players"],
          body: jsonObject({ enabled: { type: "boolean" } }),
          response: { 200: jsonObject({ ok: { type: "boolean" } }) },
        },
      },
      async (req) => {
        const id = await authService.resolveSubject(req.cookies.exp_session);
        if (!id) throw new UnauthorizedError();
        await repo.setPublicRanking(id, req.body.enabled);
        return { ok: true };
      },
    );
  };
}
